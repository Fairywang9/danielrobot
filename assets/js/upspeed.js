(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const one = selector => document.querySelector(selector);
  const many = selector => [...document.querySelectorAll(selector)];
  const menu = one('.us-menu');
  if (menu) {
    const nav = byId('us-nav');
    const open = on => {
      menu.setAttribute('aria-expanded',String(on));
      menu.setAttribute('aria-label',on ? '关闭菜单' : '展开菜单');
    };
    menu.hidden = false;
    menu.addEventListener('click',() => open(menu.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click',() => open(false));
    document.addEventListener('keydown',e => {
      if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        open(false);
        menu.focus();
      }
    });
    document.addEventListener('click',e => { if (!e.target.closest('.us-head')) open(false); });
    document.addEventListener('focusin',e => { if (!e.target.closest('.us-head')) open(false); });
  }
  for (const btn of many('[data-copy],[data-copy-url],[data-copy-citation]')) {
    const original = btn.textContent;
    btn.hidden = false;
    let timer;
    btn.setAttribute('aria-live','polite');
    btn.addEventListener('click',async () => {
      const url = one('link[rel=canonical]').href;
      let text = btn.dataset.copy ? byId(btn.dataset.copy).innerText.trim() : url;
      if (btn.hasAttribute('data-copy-citation')) {
        const head = one('.us-storyhead');
        text = head.querySelector('a').textContent + '《' + head.querySelector('h1').textContent + '》，' + head.querySelector('time').dateTime + '，' + url;
      }
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = original.includes('English') ? 'Copied' : '已复制';
        clearTimeout(timer);
        timer = setTimeout(() => { btn.textContent=original; },1800);
      } catch {
        window.prompt('请选择并复制以下文字',text);
      }
    });
  }
  const query = byId('us-q');
  if (query) {
    const rows=many('.us-indexblock .us-row');
    const normalize=s=>s.normalize('NFKC').toLowerCase();
    const haystacks=rows.map(row=>normalize(row.textContent+' '+row.dataset.terms));
    const groups=many('.us-indexblock');
    const update = () => {
      const tokens=normalize(query.value.trim()).split(/\s+/).filter(Boolean);
      let n=0;
      rows.forEach((row,i) => {
        row.hidden=!tokens.every(s => haystacks[i].includes(s));
        if (!row.hidden) n++;
      });
      groups.forEach(group=>{
        group.hidden=!group.querySelector('.us-row:not([hidden])');
        one('.us-toc a[href="#'+group.id+'"]').hidden=group.hidden;
      });
      byId('us-found').textContent = n ? '共 '+n+' 条内容' : '没有找到匹配的内容。请换个关键词或清空搜索。';
    };
    one('.us-search').hidden=false;
    query.addEventListener('input',update);
    byId('us-reset').addEventListener('click',()=>{query.value='';update();query.focus();});
    window.addEventListener('pageshow',update);
    update();
  }
  const sheet=byId('us-sheet');
  if (sheet) {
    const rows=many('#us-sheet fieldset');
    const labels={ok:'已核对',todo:'待处理',na:'不适用',unknown:'待判断'};
    const read=()=>rows.map(f=>({
      owner:f.dataset.owner,step:f.dataset.step,question:f.querySelector('legend').textContent,
      value:f.querySelector(':checked')?.value || 'unknown'
    }));
    const update=()=>{
      const data=read();
      const done=data.filter(row=>row.value!=='unknown').length;
      const todo=data.filter(row=>row.value==='todo');
      const checked=data.filter(row=>row.value==='ok').length;
      const na=done-todo.length-checked;
      byId('us-count').textContent='已判断 '+done+' / '+rows.length+' 项';
      one('#us-progress progress').value=done;
      byId('us-status').textContent='已核对 '+checked+' 项，待处理 '+todo.length+' 项，不适用 '+na+' 项。'+
        (done===data.length?'':'还剩 '+(data.length-done)+' 项待判断。');
      const tasks=byId('us-tasks');
      tasks.replaceChildren();
      todo.forEach(row=>{
        const li=document.createElement('li');
        const title=document.createElement('strong');
        title.textContent=row.owner+'　';
        li.append(title,row.step);
        tasks.append(li);
      });
      one('.us-summary').hidden=todo.length===0;
    };
    byId('us-progress').hidden=false;
    sheet.addEventListener('change',update);
    window.addEventListener('pageshow',update);
    byId('us-export').addEventListener('click',()=>{
      const data=read();
      const time=new Date();
      const out=['企业网络安全自查记录','增速科技　'+time.toLocaleString('zh-CN'),one('link[rel=canonical]').href,
        '记录用于安排内部复核，不代表安全等级或合规结论。请按企业内部文件要求保管。','','优先处理'];
      const todo=data.filter(row=>row.value==='todo');
      if (todo.length===0) out.push('暂未标记待处理项。');
      todo.forEach((row,i)=>out.push((i+1)+'. '+row.owner+'　'+row.step));
      out.push('','逐项记录');
      data.forEach((row,i)=>out.push((i+1)+'. ['+labels[row.value]+'] '+row.question,'建议负责人　'+row.owner,'建议动作　'+row.step,''));
      const blob=new Blob(['\ufeff'+out.join('\r\n')],{type:'text/plain;charset=utf-8'});
      const a=document.createElement('a');
      a.href=URL.createObjectURL(blob);
      a.download='增速科技-企业网络安全自查记录.txt';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    });
    byId('us-print').addEventListener('click',()=>window.print());
    byId('us-clear').addEventListener('click',()=>{
      if (sheet.querySelector(':checked') && window.confirm('确定清空本页所有判断？未导出的选择将丢失。')) {
        for (const input of sheet.querySelectorAll('input')) input.checked=false;
        update();
      }
    });
    update();
  }
})();
