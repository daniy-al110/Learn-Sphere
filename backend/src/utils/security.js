const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { supabase } = require('../config/db');

const COURSE_TOKENS_FILE = path.resolve(__dirname, '../data/course_tokens.json');
const STUDENT_INVITES_FILE = path.resolve(__dirname, '../data/student_invitations.json');
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const BAN_DURATION_MS = 30 * 60 * 1000; // 30 minutes

// Fallback in-memory store used only if ip_rate_limits table has not been created in Supabase yet
const fallbackRateLimitStore = new Map();

function readJsonFallback(filePath) {
  try {
    if (!fs.existsSync(filePath)) return {};
    return JSON.parse(fs.readFileSync(filePath, 'utf8') || '{}');
  } catch {
    return {};
  }
}

function writeJsonFallback(filePath, data) {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error('Fallback JSON write error:', e.message);
  }
}

function generateHighEntropyToken(courseId) {
  const randomHex = crypto.randomBytes(12).toString('hex');
  return `LS-tok-${courseId}-${randomHex}`;
}

function formatTokenRow(row) {
  return {
    courseId: Number(row.course_id),
    token: row.token,
    isPublicLinkEnabled: row.is_public_link_enabled !== false,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Get or create high-entropy token for a course (Supabase `course_tokens` table)
 */
async function getCourseTokenInfo(courseId) {
  const numId = Number(courseId);
  const { data: existing, error } = await supabase
    .from('course_tokens')
    .select('*')
    .eq('course_id', numId)
    .maybeSingle();

  if (error && error.code === 'PGRST205') {
    const store = readJsonFallback(COURSE_TOKENS_FILE);
    const idStr = String(numId);
    if (!store[idStr]) {
      store[idStr] = {
        courseId: numId,
        token: generateHighEntropyToken(numId),
        isPublicLinkEnabled: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      writeJsonFallback(COURSE_TOKENS_FILE, store);
    }
    return store[idStr];
  }

  if (existing) return formatTokenRow(existing);

  const now = new Date().toISOString();
  const newRow = {
    course_id: numId,
    token: generateHighEntropyToken(numId),
    is_public_link_enabled: true,
    created_at: now,
    updated_at: now,
  };
  const { data: inserted, error: insErr } = await supabase
    .from('course_tokens')
    .insert([newRow])
    .select('*')
    .single();
  if (insErr) throw insErr;
  return formatTokenRow(inserted);
}

/**
 * Regenerate token for a course (revokes old token instantly)
 */
async function regenerateCourseToken(courseId) {
  const numId = Number(courseId);
  const newToken = generateHighEntropyToken(numId);
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from('course_tokens')
    .upsert(
      [{ course_id: numId, token: newToken, updated_at: now }],
      { onConflict: 'course_id' }
    )
    .select('*')
    .single();

  if (error && error.code === 'PGRST205') {
    const store = readJsonFallback(COURSE_TOKENS_FILE);
    const idStr = String(numId);
    store[idStr] = {
      ...(store[idStr] || { courseId: numId, isPublicLinkEnabled: true }),
      token: newToken,
      updatedAt: now,
    };
    writeJsonFallback(COURSE_TOKENS_FILE, store);
    return store[idStr];
  }
  if (error) throw error;
  return formatTokenRow(data);
}

/**
 * Toggle invite-only mode for a course
 */
async function toggleCoursePublicLink(courseId, enabled) {
  const numId = Number(courseId);
  const current = await getCourseTokenInfo(numId);
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from('course_tokens')
    .update({ is_public_link_enabled: Boolean(enabled), updated_at: now })
    .eq('course_id', numId)
    .select('*')
    .single();

  if (error && error.code === 'PGRST205') {
    const store = readJsonFallback(COURSE_TOKENS_FILE);
    const idStr = String(numId);
    store[idStr] = { ...current, isPublicLinkEnabled: Boolean(enabled), updatedAt: now };
    writeJsonFallback(COURSE_TOKENS_FILE, store);
    return store[idStr];
  }
  if (error) throw error;
  return formatTokenRow(data);
}

/**
 * Check IP ban status (Supabase `ip_rate_limits` table)
 */
async function checkIpBan(ip) {
  const { data: record, error } = await supabase
    .from('ip_rate_limits')
    .select('*')
    .eq('ip', ip)
    .maybeSingle();

  if (error && error.code === 'PGRST205') {
    const rec = fallbackRateLimitStore.get(ip);
    if (!rec) return { isBanned: false };
    if (rec.bannedUntil && Date.now() < rec.bannedUntil) {
      return { isBanned: true, minutesLeft: Math.ceil((rec.bannedUntil - Date.now()) / (60 * 1000)) };
    }
    if (rec.bannedUntil && Date.now() >= rec.bannedUntil) fallbackRateLimitStore.delete(ip);
    return { isBanned: false };
  }

  if (!record) return { isBanned: false };
  const bannedUntilMs = record.banned_until ? new Date(record.banned_until).getTime() : null;
  if (bannedUntilMs && Date.now() < bannedUntilMs) {
    const minutesLeft = Math.ceil((bannedUntilMs - Date.now()) / (60 * 1000));
    return { isBanned: true, minutesLeft };
  }
  if (bannedUntilMs && Date.now() >= bannedUntilMs) {
    await supabase.from('ip_rate_limits').delete().eq('ip', ip);
  }
  return { isBanned: false };
}

/**
 * Register failed token attempt. Bans IP after 3 attempts within 10 minutes for 30 minutes.
 */
async function registerFailedAttempt(ip) {
  const now = Date.now();
  const { data: existing, error } = await supabase
    .from('ip_rate_limits')
    .select('*')
    .eq('ip', ip)
    .maybeSingle();

  if (error && error.code === 'PGRST205') {
    const rec = fallbackRateLimitStore.get(ip) || { failedAttempts: 0, firstAttemptAt: now, bannedUntil: null };
    if (!rec.firstAttemptAt || now - rec.firstAttemptAt > ATTEMPT_WINDOW_MS) {
      rec.failedAttempts = 0;
      rec.firstAttemptAt = now;
    }
    rec.failedAttempts += 1;
    if (rec.failedAttempts >= 3) rec.bannedUntil = now + BAN_DURATION_MS;
    fallbackRateLimitStore.set(ip, rec);
    return rec;
  }

  let failedAttempts = existing ? Number(existing.failed_attempts || 0) : 0;
  let firstAttemptAt = existing && existing.first_attempt_at ? new Date(existing.first_attempt_at).getTime() : now;
  if (!existing || now - firstAttemptAt > ATTEMPT_WINDOW_MS) {
    failedAttempts = 0;
    firstAttemptAt = now;
  }
  failedAttempts += 1;
  const bannedUntilIso = failedAttempts >= 3 ? new Date(now + BAN_DURATION_MS).toISOString() : null;

  await supabase.from('ip_rate_limits').upsert([{
    ip,
    failed_attempts: failedAttempts,
    first_attempt_at: new Date(firstAttemptAt).toISOString(),
    banned_until: bannedUntilIso,
  }], { onConflict: 'ip' });

  return { failedAttempts, firstAttemptAt, bannedUntil: bannedUntilIso };
}

async function resetFailedAttempts(ip) {
  fallbackRateLimitStore.delete(ip);
  await supabase.from('ip_rate_limits').delete().eq('ip', ip);
}

/**
 * Verify token strictly (exact match + IP rate limit check)
 */
async function verifyTokenStrict(token, ip) {
  const banStatus = await checkIpBan(ip);
  if (banStatus.isBanned) {
    return {
      valid: false,
      status: 429,
      error: `Too many invalid attempts. Your IP has been temporarily banned for security. Try again in ${banStatus.minutesLeft} minutes.`,
    };
  }

  if (!token || typeof token !== 'string') {
    const rec = await registerFailedAttempt(ip);
    return {
      valid: false,
      status: 400,
      error: `Invalid token. (${Math.max(0, 3 - rec.failedAttempts)} attempts remaining before IP auto-ban)`,
    };
  }

  const cleanToken = token.trim();
  const { data: matched, error } = await supabase
    .from('course_tokens')
    .select('*')
    .eq('token', cleanToken)
    .maybeSingle();

  let matchedEntry = null;
  if (error && error.code === 'PGRST205') {
    const store = readJsonFallback(COURSE_TOKENS_FILE);
    matchedEntry = Object.values(store).find(entry => entry.token === cleanToken) || null;
  } else if (matched) {
    matchedEntry = formatTokenRow(matched);
  }

  if (!matchedEntry) {
    const rec = await registerFailedAttempt(ip);
    if (rec.failedAttempts >= 3) {
      return {
        valid: false,
        status: 429,
        error: 'Too many failed attempts. Your IP has been banned for 30 minutes.',
      };
    }
    return {
      valid: false,
      status: 403,
      error: `Invalid or expired class token. (${Math.max(0, 3 - rec.failedAttempts)} attempts remaining before IP auto-ban)`,
    };
  }

  if (!matchedEntry.isPublicLinkEnabled) {
    return {
      valid: false,
      status: 403,
      error: 'This class is currently set to Invite-Only. Public link joining is disabled by the academy.',
    };
  }

  await resetFailedAttempts(ip);
  return {
    valid: true,
    courseId: matchedEntry.courseId,
  };
}

/**
 * Student Email Invitations (Supabase `student_invitations` table)
 */
async function createStudentInvitation({ name, email, courseId, degree_program, department }) {
  const token = `LS-inv-${crypto.randomBytes(16).toString('hex')}`;
  const now = new Date().toISOString();
  const expiresAtIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const row = {
    token,
    name: String(name).trim(),
    email: String(email).toLowerCase().trim(),
    course_id: courseId ? Number(courseId) : null,
    degree_program: degree_program || 'BS',
    department: department || 'Computer Science',
    used: false,
    expires_at: expiresAtIso,
    created_at: now,
  };

  const { error } = await supabase.from('student_invitations').insert([row]);
  if (error && error.code === 'PGRST205') {
    const invites = readJsonFallback(STUDENT_INVITES_FILE);
    invites[token] = {
      token,
      name: row.name,
      email: row.email,
      courseId: row.course_id,
      degree_program: row.degree_program,
      department: row.department,
      used: false,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
      createdAt: now,
    };
    writeJsonFallback(STUDENT_INVITES_FILE, invites);
    return invites[token];
  }
  if (error) throw error;

  return {
    token: row.token,
    name: row.name,
    email: row.email,
    courseId: row.course_id,
    degree_program: row.degree_program,
    department: row.department,
    used: false,
    expiresAt: new Date(expiresAtIso).getTime(),
    createdAt: now,
  };
}

async function verifyStudentInvitationToken(token) {
  if (!token || typeof token !== 'string') {
    return { valid: false, status: 400, error: 'Invitation token is required.' };
  }
  const cleanToken = token.trim();
  const { data: row, error } = await supabase
    .from('student_invitations')
    .select('*')
    .eq('token', cleanToken)
    .maybeSingle();

  let invite = null;
  if (error && error.code === 'PGRST205') {
    const invites = readJsonFallback(STUDENT_INVITES_FILE);
    invite = invites[cleanToken] || null;
  } else if (row) {
    invite = {
      token: row.token,
      name: row.name,
      email: row.email,
      courseId: row.course_id,
      degree_program: row.degree_program,
      department: row.department,
      used: Boolean(row.used),
      expiresAt: row.expires_at ? new Date(row.expires_at).getTime() : null,
      createdAt: row.created_at,
    };
  }

  if (!invite) {
    return { valid: false, status: 404, error: 'Invalid or expired invitation link.' };
  }
  if (invite.used) {
    return { valid: false, status: 410, error: 'This invitation link has already been used.' };
  }
  if (invite.expiresAt && Date.now() > invite.expiresAt) {
    return { valid: false, status: 410, error: 'This invitation link has expired.' };
  }
  return { valid: true, invite };
}

async function markStudentInvitationUsed(token) {
  const cleanToken = token.trim();
  const now = new Date().toISOString();
  const { error } = await supabase
    .from('student_invitations')
    .update({ used: true, used_at: now })
    .eq('token', cleanToken);

  if (error && error.code === 'PGRST205') {
    const invites = readJsonFallback(STUDENT_INVITES_FILE);
    if (invites[cleanToken]) {
      invites[cleanToken].used = true;
      invites[cleanToken].usedAt = now;
      writeJsonFallback(STUDENT_INVITES_FILE, invites);
    }
  }
}

async function listPendingStudentInvitations(courseIds = [], isMaster = false) {
  const { data: rows, error } = await supabase
    .from('student_invitations')
    .select('*')
    .eq('used', false)
    .order('created_at', { ascending: false });

  let list = [];
  if (error && error.code === 'PGRST205') {
    const invites = readJsonFallback(STUDENT_INVITES_FILE);
    list = Object.values(invites)
      .filter(i => !i.used)
      .map(i => ({
        token: i.token,
        name: i.name,
        email: i.email,
        course_id: i.courseId || null,
        degree_program: i.degree_program,
        department: i.department,
        expires_at: i.expiresAt ? new Date(i.expiresAt).toISOString() : null,
        created_at: i.createdAt,
      }));
  } else if (error) {
    throw error;
  } else {
    list = rows || [];
  }

  if (!isMaster && Array.isArray(courseIds)) {
    const allowed = new Set(courseIds.map(Number));
    list = list.filter(i => !i.course_id || allowed.has(Number(i.course_id)));
  }

  return list;
}

async function revokeStudentInvitation(token) {
  const cleanToken = String(token || '').trim();
  if (!cleanToken) return false;
  const { error } = await supabase
    .from('student_invitations')
    .delete()
    .eq('token', cleanToken);

  if (error && error.code === 'PGRST205') {
    const invites = readJsonFallback(STUDENT_INVITES_FILE);
    if (invites[cleanToken]) {
      delete invites[cleanToken];
      writeJsonFallback(STUDENT_INVITES_FILE, invites);
    }
    return true;
  }
  if (error) throw error;
  return true;
}

module.exports = {
  getCourseTokenInfo,
  regenerateCourseToken,
  toggleCoursePublicLink,
  verifyTokenStrict,
  checkIpBan,
  registerFailedAttempt,
  createStudentInvitation,
  verifyStudentInvitationToken,
  markStudentInvitationUsed,
  listPendingStudentInvitations,
  revokeStudentInvitation,
};
