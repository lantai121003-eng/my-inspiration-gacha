'use strict';
window.PortfolioCaseStudy = (() => {
  let observer;
  const labels = {
    overview: ['CONTEXT', '项目概览'],
    problem: ['PEOPLE & NEEDS', '用户与需求'],
    thinking: ['PRODUCT THINKING', '产品思考'],
    design: ['DESIGN & BUILD', '设计与实现'],
    outcome: ['OUTCOME & REFLECTION', '成果与复盘'],
    materials: ['PROJECT FILES', '项目材料']
  };
  function paragraphs(text) {
    const escape = window.PortfolioView.escape;
    return text.split(/\n+/).filter(line => line.trim()).map(line => {
      if (/^https:\/\/\S+$/.test(line.trim())) {
        try {
          const address = new URL(line.trim());
          return `<a class="case-resource" href="${escape(address.href)}" target="_blank" rel="noopener noreferrer"><span>查看项目资料 ↗<small>${escape(address.hostname)}</small></span></a>`;
        } catch {}
      }
      return `<p>${escape(line)}</p>`;
    }).join('');
  }
  function figure(project) {
    if (!project.cover) return '';
    const escape = window.PortfolioView.escape;
    const fashion = project.id === 'ai-fashion-saas';
    const source = fashion ? 'assets/hi3d-fashion-scene-detail.webp' : project.cover;
    return `<figure class="case-figure${fashion ? ' case-figure--wide' : ''}"><img class="content-cover" src="${escape(source)}" alt="${escape(project.title)}的实际页面${fashion ? '局部' : '预览'}" width="1080" height="720" loading="lazy" decoding="async"><figcaption><span>${fashion ? '服装搭配场景 · Demo 页面局部' : '作品页面预览'}</span><span>SCREEN CAPTURE</span></figcaption></figure>`;
  }
  function render(project, index, total, artwork) {
    const escape = window.PortfolioView.escape;
    const keys = window.PortfolioContent.sectionKeys;
    const populated = keys.filter(key => project.sections?.[key]?.trim());
    const pending = keys.filter(key => !populated.includes(key));
    const navigation = populated.map((key, position) => `<button type="button" data-case-target="case-${key}"${position === 0 ? ' aria-current="location"' : ''}>${labels[key][1]}<span aria-hidden="true">↗</span></button>`).join('');
    const sections = populated.map(key => {
      const text = project.sections[key];
      let supplement = '';
      if (key === 'overview' && project.id === 'ai-fashion-saas') {
        const scenes = ['款式设计', '虚拟商拍', '智能排版', '营销素材生成'].filter(label => text.includes(label));
        if (scenes.length) supplement = `<div class="case-scenes" aria-label="产品覆盖的场景">${scenes.map(label => `<span>${escape(label)}</span>`).join('')}</div>`;
      }
      if (key === 'thinking') {
        const flow = text.match(/体验路径[：:]\s*([^\n。]+)/)?.[1]?.split(/\s*→\s*/).filter(Boolean);
        if (flow?.length > 1) supplement = `<ol class="case-flow" aria-label="使用流程">${flow.map(step => `<li>${escape(step)}</li>`).join('')}</ol>`;
      }
      if (key === 'design') supplement = figure(project);
      return `<section class="case-section case-section--${key}" id="case-${key}" aria-labelledby="case-heading-${key}"><p class="eyebrow">${labels[key][0]}</p><h2 id="case-heading-${key}" tabindex="-1">${labels[key][1]}</h2><div class="case-copy">${paragraphs(text)}</div>${supplement}</section>`;
    }).join('');
    const unfinished = pending.length ? `<aside class="case-pending"><p class="eyebrow">TO BE ADDED</p><h2>更多项目记录，整理中。</h2><p>${pending.map(key => labels[key][1]).join(' · ')}待补充。</p><p>当前可先查看作品介绍${project.demoUrl ? '与在线演示' : ''}。</p></aside>` : '';
    return `<a class="case-back textlink" href="#works">← 返回作品集</a><header class="detailintro case-intro"><div><p class="eyebrow">${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')} · ${escape(project.type)}</p><h1>${escape(project.title)}</h1><p class="project-en">${escape(project.english)}</p><p class="muted case-description">${escape(project.description)}</p><dl class="case-meta"><div><dt>我的角色 / ROLE</dt><dd>${escape(project.role)}</dd></div><div><dt>项目类型 / TYPE</dt><dd>${escape(project.type)}</dd></div></dl>${window.PortfolioView.projectActions(project)}</div><div class="detailart case-cover" style="--art:${project.bg}">${artwork}</div></header>${window.PortfolioView.experience(project, index)}<div class="case-layout"><aside class="case-index"><p class="eyebrow">IN THIS PROJECT</p><nav class="case-menu" aria-label="项目章节">${navigation || '<span>项目记录整理中</span>'}</nav></aside><div class="case-story">${sections}${unfinished}</div></div>`;
  }
  function dispose() { observer?.disconnect(); }
  function bind() {
    dispose();
    const controls = [...document.querySelectorAll('[data-case-target]')];
    function select(target) {
      controls.forEach(button => {
        if (button.dataset.caseTarget === target) button.setAttribute('aria-current', 'location');
        else button.removeAttribute('aria-current');
      });
    }
    controls.forEach(button => {
      button.onclick = () => {
        const target = document.getElementById(button.dataset.caseTarget);
        if (!target) return;
        target.querySelector('h2').focus({ preventScroll: true });
        target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('no-motion') ? 'instant' : 'smooth', block: 'start' });
        select(target.id);
      };
    });
    observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top);
      if (visible[0]) select(visible[0].target.id);
    }, { rootMargin: '-10% 0px -60% 0px' });
    document.querySelectorAll('.case-section').forEach(section => observer.observe(section));
  }
  return { render, bind, dispose };
})();
