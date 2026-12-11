(function () {
  'use strict';
  const flag='__lms_video_monitor_'+chrome.runtime.id;
  if(window[flag]) return; window[flag]=true;
  const Solver=window.LmsVideoSolver;
  const host=document.createElement('div'); host.id='lms-video-monitor-host'; document.body.appendChild(host);
  const root=host.attachShadow({mode:'open'});
  const link=document.createElement('link'); link.rel='stylesheet'; link.href=chrome.runtime.getURL('panel.css'); root.append(link);
  const wrap=document.createElement('div'); wrap.className='lmsx';
  wrap.innerHTML=`<button class="lmsx-launcher" id="launcher" title="LMS Video Monitor" aria-label="Mở bảng video">▶</button>
    <section class="lmsx-panel" id="panel" hidden><header class="lmsx-head"><span class="lmsx-dot off" id="dot"></span><span class="lmsx-title">LMS Video Monitor</span><span class="lmsx-spacer"></span><span class="lmsx-badge ok">Chỉ video</span><button class="lmsx-icon-btn" id="close" aria-label="Đóng">✕</button></header>
    <div class="lmsx-body"><div class="lmsx-col"><label class="lmsx-label" for="course">Khóa học</label><select class="lmsx-select" id="course" disabled><option value="${Solver.course.id}">${Solver.course.name}</option></select></div>
    <div class="lmsx-col"><label class="lmsx-label" for="scope">Phạm vi kiểm tra</label><select class="lmsx-select" id="scope"><option value="lesson">Bài đang mở</option><option value="session">Session này</option><option value="course">Khóa đã chọn</option></select></div>
    <div class="lmsx-row"><button class="lmsx-btn primary" id="complete">Xem để hoàn thành video</button><button class="lmsx-btn danger" id="stop" disabled>Dừng</button></div>
    <div class="lmsx-row"><button class="lmsx-btn" id="check">Kiểm tra tiến độ theo phạm vi</button></div><div class="lmsx-activity" id="activity" role="status">Sẵn sàng.</div><div class="lmsx-stats" id="stats"></div><div class="lmsx-log" id="log" role="log"></div><div class="lmsx-note">Nút hoàn thành dùng cho bài đang mở. Xem bằng trình phát LMS và tự trả lời câu hỏi trong video. Không cần API key.</div></div></section>`;
  root.append(wrap);
  const q=id=>root.getElementById(id);
  function log(level,text){const line=document.createElement('div');line.className='lmsx-line '+level;line.textContent='['+new Date().toLocaleTimeString('vi-VN')+'] '+text;q('log').append(line);while(q('log').childElementCount>200)q('log').firstElementChild.remove();q('log').scrollTop=q('log').scrollHeight;q('activity').textContent=text;}
  Solver.onLog=log;
  Solver.onState=({running,stats})=>{for(const id of ['check','scope','complete'])q(id).disabled=running;q('stop').disabled=!running;q('dot').classList.toggle('off',!running);q('stats').textContent=`Hoàn thành ${stats.done} · Chưa xong ${stats.pending} · Chưa rõ ${stats.unknown} · Lỗi ${stats.failed}`;};
  q('launcher').onclick=()=>{q('panel').hidden=!q('panel').hidden;};
  q('close').onclick=()=>{q('panel').hidden=true;};
  q('stop').onclick=()=>Solver.stop();
  q('complete').onclick=()=>Solver.watchCurrent();
  q('check').onclick=()=>Solver.start({scope:q('scope').value,courseId:Solver.course.id});
  window.addEventListener('pagehide',()=>Solver.stop()); Solver.emit();
})();
