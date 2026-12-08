const { supabase, db } = require('../config/db');
const { computeOpenEnrollmentState, getCourseCreditHours, buildChallanNumber, parseChallanRow, validateTeacherIds, syncCourseTeachers, getOpenEnrollmentWindow, requireOpenEnrollmentWindow, getStudentFeeBreakdown, issueFeeChallan } = require('../utils/helpers');
const bcrypt = require('bcryptjs');
const emailService = require('../../emailService');

exports.get_api_meetings = async (req, res) => {
  try {
    const { role, user_id } = req.query;
    let query = supabase.from('meetings').select('*');
    if (role === 'student') {
      const { data: enrollments } = await supabase.from('enrollments').select('course_id').eq('student_id', user_id);
      if (enrollments && enrollments.length > 0) {
        const courseIds = enrollments.map(e => e.course_id);
        const { data: courses } = await supabase.from('courses').select('teacher_id').in('course_id', courseIds);
        const { data: ctRows } = await supabase.from('course_teachers').select('teacher_id').in('course_id', courseIds);
        const teacherIds = [
          ...new Set([
            ...(courses || []).map(c => c.teacher_id),
            ...(ctRows || []).map(c => c.teacher_id),
          ].filter(Boolean)),
        ];
        if (teacherIds.length > 0) {
          query = query.in('host_id', teacherIds).eq('host_type', 'teacher');
        } else {
          return res.json({ success: true, meetings: [] });
        }
      } else {
        return res.json({ success: true, meetings: [] });
      }
    } else if (role === 'teacher' || role === 'admin') {
      query = query.eq('host_id', user_id).eq('host_type', role);
    }
    const { data: meetings, error } = await query;
    if (error) throw error;

    let outMeetings = meetings || [];
    if (role === 'student' && user_id && outMeetings.length > 0) {
      const meetingIds = outMeetings.map(m => m.meeting_id);
      const { data: attRows } = await supabase
        .from('meeting_attendees')
        .select('meeting_id, status')
        .eq('student_id', user_id)
        .in('meeting_id', meetingIds);
      const statusMap = new Map((attRows || []).map(a => [Number(a.meeting_id), a.status]));
      outMeetings = outMeetings.map(m => ({
        ...m,
        attendance_status: statusMap.get(Number(m.meeting_id)) || null,
      }));
    }

    res.json({ success: true, meetings: outMeetings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.post_api_meetings = async (req, res) => {
  try {
    const { title, description, host_id, host_type, meeting_type, start_time, end_time, location_or_url, attendees, course_id } = req.body;
    const { data, error } = await supabase.from('meetings').insert([{
      title, description, host_id, host_type, meeting_type, start_time, end_time, location_or_url
    }]).select();
    if (error) throw error;

    const meetingId = data[0].meeting_id;
    let attendeeIds = Array.isArray(attendees) ? [...new Set(attendees.map(Number).filter(Boolean))] : [];

    if (attendeeIds.length === 0 && course_id) {
      const { data: enrRows } = await supabase
        .from('enrollments')
        .select('student_id')
        .eq('course_id', course_id);
      attendeeIds = [...new Set((enrRows || []).map(e => Number(e.student_id)).filter(Boolean))];
    }

    if (attendeeIds.length > 0) {
      const inserts = attendeeIds.map(student_id => ({ meeting_id: meetingId, student_id }));
      await supabase.from('meeting_attendees').insert(inserts);
    }
    res.json({ success: true, meeting_id: meetingId, invited_count: attendeeIds.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.get_api_meetings_id_attendees = async (req, res) => {
  try {
    const { data, error } = await supabase.from('meeting_attendees')
      .select('*, students(name, email)')
      .eq('meeting_id', req.params.id);
    if (error) throw error;
    const attendees = (data || []).map(d => ({
      ...d,
      student_name: (d.students && d.students.name) || '',
      email: (d.students && d.students.email) || '',
    }));
    res.json({ success: true, attendees });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.put_api_meetings_id_attendees_studentId = async (req, res) => {
  try {
    const { status } = req.body;
    const { error } = await supabase.from('meeting_attendees')
      .update({ status })
      .match({ meeting_id: req.params.id, student_id: req.params.studentId });
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.delete_api_meetings_id = async (req, res) => {
  try {
    const { error } = await supabase.from('meetings').delete().eq('meeting_id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
