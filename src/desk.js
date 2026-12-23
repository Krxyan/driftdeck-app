
function resumeLabel(){
 if(day===S.engine.final?.day)return 'Question '+(S.engine.final.pos+1)+' of 5'
 const n=S.levels[day];return n<3?'Section '+(n+1)+' of 3':n===3?'Guided case':'Final quiz'
}
function resumeLesson(){enter()}
function shortcut44(){
 show('Keyboard shortcuts',`<div class="keys44">${[['?','Open the guide and tips'],['F11','Toggle full screen'],['Ctrl + K','Search lessons and projects'],['Alt + L','Open your next unfinished lesson'],['Alt + R','Open review'],['Alt + S','Open SOC cases'],['Alt + F','Toggle lesson focus mode'],['Tab / Shift + Tab','Move between controls'],['Space / Enter','Choose a control'],['Esc','Close dialog or exit focus'],['Ctrl + plus / minus','Adjust zoom']].map(([a,b])=>'<div class="spMeta"><strong>'+a+'</strong><span>'+b+'</span></div>').join('')}</div>`,'Desktop · 4.7')
}
function read44(){
 S.engine.focus=!S.engine.focus;save();theme()
 const b=$('[data-act="readingMode"]')
 if(b)b.innerHTML=I(S.engine.focus?'Minimize2':'Maximize2',15)+(S.engine.focus?'Exit focus':'Focus')
}
document.addEventListener('keydown',e=>{
 if(!courses.security()||modal.open||e.target.closest('textarea,select,input')||e.repeat)return
 const k=e.key.toLowerCase()
 if(page===5&&S.engine.focus&&k==='escape'){read44();return}
 if(!e.altKey||e.ctrlKey||e.shiftKey||!['l','r','s','f'].includes(k))return
 e.preventDefault()
 if(k==='l'){day=next();enter()}
 else if(k==='r')go(9)
 else if(k==='s')go(11)
 else if(k==='f'&&page===5)read44()
})
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-act]')?.dataset.act
 if(a==='readingMode')read44()
 if(a==='keys44')shortcut44()
})

// Restore case controls without interpreting any saved text as markup.
function drillControls(){
 return Array.from(main.querySelectorAll('.lesson .drill select, .lesson #measure, .lesson .digest'))
}
function restoreControls(){
 if(section!==3)return
 const draft=S.engine.drills[day]
 drillControls().forEach((el,i)=>{if(i<draft.length)el.value=draft[i]})
 if($('#log')&&$('#who'))$('#log').innerHTML=table($('#who').value,$('#which').value)
}
document.addEventListener('input',e=>{
 if(page!==5||section!==3||modal.open)return
 const els=drillControls()
 if(!els.includes(e.target))return
 S.engine.drills[day]=els.map(v=>v.value);save()
})
