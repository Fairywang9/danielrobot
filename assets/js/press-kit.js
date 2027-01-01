/* Build the ZIP only on request from the exact public files shown on the press page. */
(() => {
  const files = [["增速科技-企业网络安全自查表.pdf","/security/field-checklist.pdf"],["增速科技、增速智谈与增速商谈-中英文品牌介绍.pdf","/press/upspeed-profile.pdf"],["中英文品牌简介与使用说明.txt","/press/brand.txt"],["增速科技-原标志.png","/assets/brand/upspeed-original.png"],["增速科技-公司头像.png","/assets/brand/upspeed.png"],["增速智谈-横版原标志.png","/pics/zhitan/logo-zhitan-horizontal.png"],["增速智谈-徽章原标志.png","/pics/zhitan/logo-zhitan-badge.png"],["增速科技-分享横图.png","/assets/brand/s-share.png"],["增速智谈-分享横图.png","/assets/brand/z-share.png"],["增速商谈-分享横图.png","/assets/brand/u-share.png"],["Upspeed-Tech-分享横图.png","/assets/brand/en-share.png"],["企业网络安全-分享横图.png","/assets/brand/security-share.png"],["增速科技-竖版介绍.png","/press/upspeed-card.png"],["增速智谈-竖版介绍.png","/press/danielrobot-card.png"],["增速商谈-竖版介绍.png","/press/utalk-card.png"]];
  const button = document.getElementById('download-kit');
  const message = document.getElementById('kit-status');
  if (!button || !window.fflate || !window.fetch) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    button.disabled = true;
    button.setAttribute('aria-busy','true');
    try {
      message.textContent = '正在准备 15 份公开资料…';
      const content = {};
      let cursor = 0;
      const task = async () => {
        while(cursor < files.length) {
          const [name, path] = files[cursor++];
          const result = await fetch(path,{credentials:'omit',redirect:'error'});
          if(!result.ok || result.headers.get('content-type')?.includes('text/html')) throw new Error('unavailable');
          content[name]=new Uint8Array(await result.arrayBuffer());
        }
      };
      await Promise.all([task(),task(),task()]);
      const bytes = window.fflate.zipSync(Object.fromEntries(files.map(([name])=>[name,content[name]])),{level:0});
      const link = document.createElement('a');
      link.download='增速科技-三品牌对外资料包.zip';
      link.href=URL.createObjectURL(new Blob([bytes],{type:'application/zip'}));
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      message.textContent='资料包已生成。如果浏览器未开始下载，可使用下方分项链接。';
    } catch {
      message.textContent='暂时无法打包，请稍后重试，或使用下方分项链接。';
    } finally {
      button.disabled=false;
      button.removeAttribute('aria-busy');
    }
  });
})();
