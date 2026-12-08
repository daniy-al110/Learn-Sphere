const { supabase } = require('../config/db');
const { resolveUserWorkspaceScope } = require('../utils/workspaces');

exports.get_api_lectures = async (req, res) => {
  try {
    const { course_id, teacher_id } = req.query;
    const reqRole = req.headers['x-user-role'];
    const reqId = req.headers['x-user-id'];
    const reqEmail = req.headers['x-user-email'];

    let allowedCourseIds = null;
    if (reqRole && (reqId || reqEmail)) {
      const scope = await resolveUserWorkspaceScope(reqRole, reqId, reqEmail);
      if (!scope.isMaster) {
        allowedCourseIds = scope.courseIds ? Array.from(scope.courseIds) : [];
        if (course_id && !scope.courseIds?.has(Number(course_id))) {
          return res.json({ success: true, lectures: [] });
        }
        if (!course_id && allowedCourseIds.length === 0) {
          return res.json({ success: true, lectures: [] });
        }
      }
    }

    let query = supabase.from('lectures').select('*');
    if (course_id) {
      query = query.eq('course_id', course_id);
    } else if (allowedCourseIds && allowedCourseIds.length > 0) {
      query = query.in('course_id', allowedCourseIds);
    }
    if (teacher_id) query = query.eq('teacher_id', teacher_id);

    const { data: lectures, error } = await query.order('upload_date', { ascending: false });
    if (error) throw error;
    res.json({ success: true, lectures: lectures || [] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.post_api_lectures = async (req, res) => {
  try {
    const { course_id, teacher_id, title, description, content_type, media_url, duration_minutes } = req.body;
    const { data, error } = await supabase.from('lectures').insert([{
      course_id, teacher_id, title, description, content_type, media_url, duration_minutes
    }]).select();
    if (error) throw error;
    res.json({ success: true, lecture: data[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.delete_api_lectures_id = async (req, res) => {
  try {
    const { error } = await supabase.from('lectures').delete().eq('lecture_id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
