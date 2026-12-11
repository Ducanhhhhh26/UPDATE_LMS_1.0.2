/* Read-only LMS API; no writes or token refresh. */
(function () {
  'use strict';
  const root = 'https://lms-student.rikkei.edu.vn';
  const id = value => { if (!/^[\w-]{8,}$/.test(String(value))) throw new Error('ID không hợp lệ.'); return encodeURIComponent(value); };
  const token = () => {
    const entry = document.cookie.split(';').map(s => s.trim()).find(s => s.startsWith('lms_access_token='));
    try { return (entry && decodeURIComponent(entry.slice('lms_access_token='.length))) || localStorage.getItem('lms_access_token') || ''; } catch { return ''; }
  };
  async function get(path, signal) {
    if (location.origin !== root) throw new Error('Không đúng tên miền LMS.');
    const ac = new AbortController();
    const cancel = () => ac.abort();
    if (signal?.aborted) cancel();
    signal?.addEventListener('abort', cancel, {once:true});
    const timer = setTimeout(cancel, 15000);
    try {
      const tk = token();
      const res = await fetch(root + path, {method:'GET', credentials:'same-origin', headers:{Accept:'application/json', ...(tk ? {Authorization:'Bearer '+tk}: {})}, cache:'no-store', redirect:'error', signal:ac.signal});
      if (!res.ok) throw new Error(res.status === 401 ? 'Phiên đăng nhập hết hạn. Đăng nhập lại LMS.' : 'HTTP '+res.status);
      const data = await res.json();
      return data?.data ?? data;
    } finally { clearTimeout(timer); signal?.removeEventListener('abort',cancel); }
  }
  window.LmsVideoApi = Object.freeze({
    outline: (courseId,signal) => get('/v1/student/courses/'+id(courseId)+'/outline',signal),
    progress: (lessonId,signal) => get('/v1/student/progress/lessons/'+id(lessonId),signal)
  });
})();
