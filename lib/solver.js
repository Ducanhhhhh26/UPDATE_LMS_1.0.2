/* Native playback and official completion monitoring. No submissions or automatic answers. */
(function () {
  'use strict';
  const Api = window.LmsVideoApi;
  const course = Object.freeze({id:"6b10c325c2d761576a08b298",name:"[ADV-k24] AI Driven Software Development"});
  const context = () => { const m = location.pathname.match(/\/courses\/([\w-]{8,})(?:\/lessons\/([\w-]{8,}))?/i); return m ? {courseId:m[1],lessonId:m[2]||null}: {}; };
  function videoStatus(progress) {
    const v = progress?.components?.video ?? progress?.progress?.components?.video;
    if (!v || typeof v !== 'object') return {state:'unknown',text:'Chưa có trạng thái video.'};
    const n = v.watchPercent == null ? NaN : Number(v.watchPercent);
    const text = Number.isFinite(n) ? ' · đã xem '+Math.max(0,Math.min(100,n))+'%' : '';
    return v.done === true ? {state:'done',text:'LMS xác nhận hoàn thành'+text} : {state:'pending',text:'Chưa hoàn thành'+text};
  }
  const pause = (ms,signal) => new Promise(resolve => {
    if (signal.aborted) return resolve();
    const end = () => { clearTimeout(timer); signal.removeEventListener('abort',end); resolve(); };
    const timer = setTimeout(end,ms); signal.addEventListener('abort',end,{once:true});
  });
  const solver = {
    running:false, controller:null, onLog:()=>{}, onState:()=>{}, context, videoStatus, course,
    stats:{done:0,pending:0,unknown:0,failed:0},
    emit(){ this.onState({running:this.running,stats:{...this.stats}}); },
    stop(){ this.controller?.abort(); },
    async watchCurrent() {
      if(this.running) return;
      const ctx=context();
      if(ctx.courseId!==course.id || !ctx.lessonId) {
        this.onLog('warn','Hãy mở video của một bài thuộc khóa AI Driven.'); return;
      }
      this.running=true; this.controller=new AbortController(); const signal=this.controller.signal;
      this.stats={done:0,pending:0,unknown:0,failed:0}; this.emit();
      try {
        // Only ordinary playback, initiated by the user's click. Never seek or alter progress.
        const videos=[...document.querySelectorAll('video')].filter(v=>v.getClientRects().length && v.readyState>=1);
        if(videos.length===1 && !videos[0].ended && videos[0].paused) {
          try { Promise.resolve(videos[0].play()).catch(()=>{if(!signal.aborted)this.onLog('warn','Hãy bấm Play trực tiếp trên trình phát LMS.');}); }
          catch { this.onLog('warn','Hãy bấm Play trực tiếp trên trình phát LMS.'); }
        }
        this.onLog('info','Đang theo dõi bài hiện tại. Nếu video chưa chạy, bấm Play trên LMS; trả lời câu hỏi video khi xuất hiện.');
        let last='', errors=0;
        const deadline=Date.now()+2*60*60*1000;
        while(!signal.aborted && Date.now()<deadline) {
          const current=context();
          if(current.courseId!==ctx.courseId || current.lessonId!==ctx.lessonId) { this.onLog('warn','Đã chuyển bài. Dừng theo dõi video cũ.'); return; }
          try {
            const p=await Api.progress(ctx.lessonId,signal);
            if(signal.aborted) break;
            if(context().lessonId!==ctx.lessonId || context().courseId!==ctx.courseId) { this.onLog('warn','Đã chuyển bài. Dừng theo dõi video cũ.'); return; }
            errors=0;
            const status=videoStatus(p);
            this.stats={done:0,pending:0,unknown:0,failed:0}; this.stats[status.state]=1; this.emit();
            if(last!==status.text) { this.onLog(status.state==='done'?'ok':'info',status.text); last=status.text; }
            if(status.state==='done') { this.onLog('ok','Video đã hoàn thành theo xác nhận chính thức của LMS.'); return; }
          } catch(e) {
            if(signal.aborted) break;
            errors++; this.stats.failed=errors; this.emit(); this.onLog('warn','Chưa đọc được tiến độ: '+e.message);
            if(errors>=3) throw new Error('Dừng sau 3 lần lỗi liên tiếp. Hãy kiểm tra kết nối hoặc đăng nhập lại.');
          }
          await pause(15000,signal);
        }
        this.onLog('info',signal.aborted?'Đã dừng theo dõi.':'Hết thời gian theo dõi; LMS chưa xác nhận hoàn thành.');
      } catch(e) { this.onLog(signal.aborted?'info':'error',signal.aborted?'Đã dừng.':e.message); }
      finally { this.running=false; this.controller=null; this.emit(); }
    },
    async start({scope,courseId}) {
      if(this.running) return;
      this.running=true; this.controller=new AbortController(); const signal=this.controller.signal;
      this.stats={done:0,pending:0,unknown:0,failed:0}; this.emit();
      try {
        const ctx=context(); let lessons=[];
        if(courseId!==course.id) throw new Error("Chỉ hỗ trợ khóa AI Driven Software Development.");
        if((scope==='lesson'||scope==='session') && ctx.courseId!==course.id) throw new Error("Hãy mở bài học thuộc khóa AI Driven Software Development.");
        if(scope==='lesson') {
          if(!ctx.lessonId) throw new Error('Hãy mở một bài học trước.');
          lessons=[{id:ctx.lessonId,name:'Bài đang mở'}];
        } else {
          if(!courseId) throw new Error('Hãy chọn khóa học.');
          const outline=await Api.outline(courseId,signal);
          if(!Array.isArray(outline?.sessions)) throw new Error('Không đọc được cấu trúc khóa học.');
          const sessions=outline.sessions.slice().sort((a,b)=>(a.position||0)-(b.position||0));
          for(const s of sessions) {
            if(s.status==='LOCKED') { this.onLog('warn','Session '+s.position+' đang khóa; bỏ qua.'); continue; }
            if(scope==='session' && !(s.lessons||[]).some(l=>String(l.id)===ctx.lessonId)) continue;
            lessons.push(...(s.lessons||[]));
          }
        }
        if(!lessons.length) this.onLog('warn','Không có bài khả dụng trong phạm vi này.');
        for(const lesson of lessons) {
          if(signal.aborted) break;
          try {
            const p=await Api.progress(lesson.id,signal);
            if(signal.aborted) break;
            const v=videoStatus(p); this.stats[v.state]++;
            this.onLog(v.state==='done'?'ok':'info',(lesson.name||'Video')+': '+v.text);
          } catch(e) { if(signal.aborted) break; this.stats.failed++; this.onLog('error',(lesson.name||'Video')+': '+e.message); }
          this.emit(); await pause(500,signal);
        }
        this.onLog('info',signal.aborted?'Đã dừng.':'Đã kiểm tra xong.');
      } catch(e) { this.onLog(signal.aborted?'info':'error',signal.aborted?'Đã dừng.':e.message); }
      finally { this.running=false; this.controller=null; this.emit(); }
    }
  };
  window.LmsVideoSolver=solver;
})();
