document.getElementById('openLms').addEventListener('click',async()=>{await chrome.tabs.create({url:'https://lms-student.rikkei.edu.vn/'});window.close();});
