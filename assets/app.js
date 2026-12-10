document.querySelectorAll('header .cartlink').forEach(el=>el.remove());

const $=s=>document.querySelector(s),
wa='https://wa.me/60176761617?text=';

const menu=$('.menu');

menu.onclick=()=>{
    const open=$('nav').classList.toggle('open');
    menu.textContent=open?'×':'☰';
    menu.setAttribute('aria-expanded',open);
};

document.querySelectorAll('nav a').forEach(a=>{
    if(a.getAttribute('href')===(location.pathname.split('/').pop()||'index.html'))
        a.classList.add('active');
});

const esc=s=>String(s).replace(/[&<>"']/g,c=>({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
}[c]));

const form=$('#enquiry');

if(form)form.onsubmit=e=>{
    e.preventDefault();
    const f=new FormData(form);

    location.href=wa+encodeURIComponent(
        `Hi Jay Sports, I would like a quotation.\nName: ${f.get('name')}\nCompany: ${f.get('company')}\nCategory: ${f.get('category')}\nQuantity: ${f.get('quantity')||'To discuss'}\nRequirements: ${f.get('message')}`
    );
};

const nt=$('.navtoggle');

if(nt){
    nt.onclick=()=>{
        const on=nt.parentElement.classList.toggle('expanded');
        nt.setAttribute('aria-expanded',on);
    };

    document.addEventListener('click',e=>{
        if(!nt.parentElement.contains(e.target)){
            nt.parentElement.classList.remove('expanded');
            nt.setAttribute('aria-expanded','false');
        }
    });
}

document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
        $('nav').classList.remove('open');
        menu.textContent='☰';
        menu.setAttribute('aria-expanded','false');

        if(nt){
            nt.parentElement.classList.remove('expanded');
            nt.setAttribute('aria-expanded','false');
        }
    }
});

/* HERO SLIDESHOW */

const slides=[...document.querySelectorAll('.slides figure')];

if(slides.length){
    let i=0,timer;

    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

    slides.forEach((s,j)=>{
        s.hidden=false;
        s.classList.toggle('is-active',j===0);
    });

    const schedule=()=>{
        clearTimeout(timer);
        if(!reduced)timer=setTimeout(()=>go(i+1),7000);
    };

    const go=n=>{
        const next=(n+slides.length)%slides.length;

        if(next===i)return;

        const old=slides[i];

        old.classList.add('is-leaving');
        old.classList.remove('is-active');

        i=next;

        slides[i].classList.remove('is-leaving');
        slides[i].classList.add('is-active');

        setTimeout(()=>{
            if(!old.classList.contains('is-active'))
                old.classList.remove('is-leaving');
        },1450);

        $('#slidecount').textContent=`0${i+1} / 0${slides.length}`;

        schedule();
    };

    $('[data-prev]').onclick=()=>go(i-1);
    $('[data-next]').onclick=()=>go(i+1);

    schedule();

    let x=0;

    $('.hero').addEventListener('touchstart',e=>{
        x=e.changedTouches[0].clientX;
    },{passive:true});

    $('.hero').addEventListener('touchend',e=>{
        let d=e.changedTouches[0].clientX-x;

        if(Math.abs(d)>45)
            go(i+(d<0?1:-1));
    },{passive:true});
}

/* PROJECT IMAGE LIGHTBOX */

if($('.projectphoto')){
    const d=document.createElement('dialog');

    d.className='lightbox';

    d.innerHTML=`
        <button aria-label="Close image">Close ×</button>
        <img alt="Enlarged project photograph">
    `;

    document.body.append(d);

    d.querySelector('button').onclick=()=>d.close();

    d.onclick=e=>{
        if(e.target===d)d.close();
    };

    document.querySelectorAll('.projectphoto').forEach(b=>{
        b.onclick=()=>{
            d.querySelector('img').src=b.dataset.image;
            d.showModal();
        };
    });
}

/* SCROLL REVEAL ANIMATION */

if(
    'IntersectionObserver' in window &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
){
    const observer=new IntersectionObserver(entries=>{
        entries.forEach(e=>{
            if(e.isIntersecting){
                e.target.classList.add('reveal');
                observer.unobserve(e.target);
            }
        });
    },{threshold:.12});

    document.querySelectorAll('.sectionhead,.story,.tile,.panel')
        .forEach(e=>observer.observe(e));
}

/* WEBSITE LOADING ANIMATION */
/* Show on first visit and every refresh */

if(
    (
        !sessionStorage.getItem('jay-intro') ||
        performance.getEntriesByType('navigation')[0]?.type === 'reload'
    ) &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
){
    sessionStorage.setItem('jay-intro','1');

    const l=document.createElement('div');

    l.className='opening';

    l.innerHTML=`
        <img src="assets/logo.webp" alt="Jay Sports">
        <span>Corporate branding, made personal.</span>
    `;

    document.body.append(l);

    setTimeout(()=>l.remove(),1050);
}

/* CONTINUOUS PROJECT CAROUSEL */

(()=>{
    const viewport=document.querySelector('.project-carousel');

    if(!viewport)return;

    const track=viewport.querySelector('.project-track');
    const originals=[...track.children];
    const motion=matchMedia('(prefers-reduced-motion: reduce)');

    if(motion.matches)return;

    originals.forEach(card=>{
        const clone=card.cloneNode(true);

        clone.tabIndex=-1;
        clone.setAttribute('aria-hidden','true');
        clone.addEventListener('click',()=>card.click());

        track.append(clone);
    });

    let last=0,
        pos=0,
        expected=0,
        interacting=false,
        resumeAt=0;

    const hold=()=>{
        interacting=true;
    };

    const release=()=>{
        interacting=false;
        resumeAt=performance.now()+1800;
    };

    viewport.addEventListener('pointerdown',hold);
    window.addEventListener('pointerup',release);
    window.addEventListener('pointercancel',release);

    viewport.addEventListener('wheel',()=>{
        resumeAt=performance.now()+1800;
    },{passive:true});

    function frame(now){
        const dt=Math.min(now-last,50);

        last=now;

        const loop=
            track.children[originals.length].offsetLeft-
            track.children[0].offsetLeft;

        if(Math.abs(viewport.scrollLeft-expected)>1)
            pos=viewport.scrollLeft;

        if(
            loop>0 &&
            !interacting &&
            now>resumeAt &&
            !document.hidden &&
            !viewport.contains(document.activeElement) &&
            !document.querySelector('.lightbox[open]') &&
            !motion.matches
        ){
            pos=(pos+dt*.035)%loop;

            viewport.scrollLeft=pos;
            expected=viewport.scrollLeft;
        }else{
            pos=viewport.scrollLeft;
            expected=pos;
        }

        requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
})();

/* PRODUCT SHOWCASE */

(()=>{
    const link=x=>`product.html?id=${x.id}`;

    const back=x=>({
        'Corporate Gifts':'gifts',
        'Awards':'awards',
        'Apparel':'apparel'
    }[x.category]+'.html');

    const pic=x=>`
        <img
            loading="lazy"
            src="${esc(x.image)}"
            alt="${esc(x.name)}"
            onerror="this.onerror=null;this.src='assets/products/preview.svg'"
        >
    `;

    const card=x=>`
        <article class="tile shop-card">
            <a href="${link(x)}">
                ${pic(x)}
                <div>
                    <small>${esc(x.type)}</small>
                    <h3>${esc(x.name)}</h3>
                    <p>Request quotation</p>
                    <b>View product ↗</b>
                </div>
            </a>
        </article>
    `;

    const section=$('[data-category]');

    if(section){
        const all=catalog.filter(
            x=>x.category===section.dataset.category
        );

        const filter=$('#filter');
        const search=$('#search');

        [...new Set(all.map(x=>x.type))].forEach(t=>{
            filter.add(new Option(t,t));
        });

        const sort=document.createElement('select');

        sort.setAttribute('aria-label','Sort products');

        sort.innerHTML=`
            <option value="">Featured</option>
            <option value="az">Name A–Z</option>
            <option value="za">Name Z–A</option>
        `;

        filter.after(sort);

        function render(){
            let rows=all.filter(x=>
                (!filter.value||x.type===filter.value) &&
                `${x.name} ${x.type}`.toLowerCase()
                    .includes(search.value.toLowerCase())
            );

            if(sort.value){
                rows.sort((a,b)=>
                    a.name.localeCompare(b.name)*
                    (sort.value==='az'?1:-1)
                );
            }

            $('#count').textContent=`${rows.length} products`;

            $('#products').innerHTML=
                rows.map(card).join('')||
                '<p>No matching products.</p>';

            $('#more').hidden=true;
        }

        search.oninput=filter.onchange=sort.onchange=render;

        render();
    }

    /* PRODUCT DETAILS */

    const detail=$('#detail');

    if(detail){
        const x=catalog.find(x=>
            String(x.id)===
            new URLSearchParams(location.search).get('id')
        );

        if(!x){
            detail.innerHTML=`
                <h1>Product not found</h1>
                <a href="collections.html">Browse collections</a>
            `;
            return;
        }

        document.title=x.name+' | Jay Sports';

        detail.innerHTML=`
            <a href="${back(x)}">
                ← Back to ${esc(x.category)}
            </a>

            <div class="shop-detail">

                <div class="shop-gallery">

                    ${pic(x)}

                    <div class="shop-thumbs">
                        ${x.images.map(im=>`
                            <button type="button" data-photo="${esc(im)}">
                                <img
                                    src="${esc(im)}"
                                    alt="Product view"
                                    onerror="this.src='assets/products/preview.svg';this.onerror=null"
                                >
                            </button>
                        `).join('')}
                    </div>

                </div>

                <form id="options-form">

                    <small>
                        ${esc(x.category)} / ${esc(x.type)}
                    </small>

                    <h1>${esc(x.name)}</h1>

                    <p>${esc(x.description)}</p>

                    <h3>Request quotation</h3>

                    ${Object.entries(x.options).map(([k,v])=>`
                        <label>
                            ${esc(k)}
                            <select name="${esc(k)}">
                                ${v.map(o=>`
                                    <option>${esc(o)}</option>
                                `).join('')}
                            </select>
                        </label>
                    `).join('')}

                    <label>Quantity</label>

                    <div class="shop-qty">

                        <button type="button" data-step="-1">−</button>

                        <input
                            name="qty"
                            type="number"
                            min="1"
                            max="999999"
                            value="1"
                            required
                        >

                        <button type="button" data-step="1">+</button>

                    </div>

                    <label>
                        Additional requirements

                        <textarea
                            name="notes"
                            rows="2"
                            placeholder="Logo, sizes, deadline…"
                        ></textarea>
                    </label>

                    <button class="btn">
                        Enquire via WhatsApp ↗
                    </button>

                    <p class="enquiry-note">
                        Opens WhatsApp with your selected requirements ready to send.
                    </p>

                </form>

            </div>

            <h2>Related products</h2>

            <div
                class="related-carousel"
                tabindex="0"
                aria-label="Related products, scroll to browse"
            >
                ${catalog.filter(y=>
                    y.category===x.category&&y.id!==x.id
                ).map(card).join('')}
            </div>
        `;

        const f=$('#options-form');

        f.onclick=e=>{
            const b=e.target.closest('[data-step]');

            if(b){
                f.qty.value=Math.max(
                    1,
                    Math.min(
                        999999,
                        (Number(f.qty.value)||1)+Number(b.dataset.step)
                    )
                );
            }
        };

        detail.querySelectorAll('[data-photo]').forEach(b=>{
            b.onclick=()=>{
                detail.querySelector('.shop-gallery > img').src=
                    b.dataset.photo;
            };
        });

        f.onsubmit=e=>{
            e.preventDefault();

            const d=new FormData(f);

            const options=Object.fromEntries(
                Object.keys(x.options).map(k=>[k,d.get(k)])
            );

            const notes=d.get('notes');
            const qty=Number(d.get('qty'));

            const message=[
                'Hi Jay Sports, I would like a quotation.',
                '',
                `Product: ${x.name}`,
                `Category: ${x.category}`,
                ...Object.entries(options).map(([k,v])=>`${k}: ${v}`),
                `Estimated quantity: ${qty}`,
                `Additional requirements: ${notes.trim()||'To discuss'}`
            ].join('\n');

            location.href=wa+encodeURIComponent(message);
        };
    }

    if($('#cart-page'))
        location.replace('collections.html');

})();

/* RELATED PRODUCTS DESKTOP CAROUSEL */

(()=>{
    const start=()=>{
        const rail=document.querySelector('.related-carousel');

        if(!rail)return;

        const desktop=matchMedia(
            '(min-width: 901px) and (prefers-reduced-motion: no-preference)'
        );

        let timer,visible=true;

        const stop=()=>clearInterval(timer);

        const run=()=>{
            stop();

            if(
                !desktop.matches ||
                !visible ||
                document.hidden ||
                rail.matches(':hover,:focus-within')
            )return;

            timer=setInterval(()=>{
                const first=rail.firstElementChild;

                if(!first)return;

                const step=
                    first.getBoundingClientRect().width+
                    parseFloat(getComputedStyle(rail).columnGap||0);

                const end=rail.scrollWidth-rail.clientWidth;

                rail.scrollTo({
                    left:rail.scrollLeft>=end-5
                        ?0
                        :Math.min(end,rail.scrollLeft+step),
                    behavior:'smooth'
                });

            },3500);
        };

        ['mouseenter','focusin'].forEach(e=>{
            rail.addEventListener(e,stop);
        });

        ['mouseleave','focusout'].forEach(e=>{
            rail.addEventListener(e,()=>{
                requestAnimationFrame(run);
            });
        });

        desktop.addEventListener('change',run);
        document.addEventListener('visibilitychange',run);

        if('IntersectionObserver' in window){
            new IntersectionObserver(entries=>{
                visible=entries[0].isIntersecting;
                run();
            }).observe(rail);
        }

        run();
    };

    if(document.readyState==='loading'){
        document.addEventListener('DOMContentLoaded',start);
    }else{
        start();
    }
})();

/* TRUSTED BRAND LOGO CAROUSEL */

(()=>{
    const style=document.createElement('style');

    style.textContent=`

        .brand-showcase{
            padding:32px 0 36px!important;
            text-align:center;
            overflow:hidden;
        }

        .brand-showcase .brand-window{
            display:block;
            margin:20px 0 0;
            overflow:hidden;
            mask-image:linear-gradient(
                to right,
                transparent,
                #000 7%,
                #000 93%,
                transparent
            );
        }

        .brand-showcase .brand-track{
            display:flex;
            flex-wrap:nowrap;
            justify-content:flex-start;
            width:max-content;
            gap:0;
            margin:0;
            animation:jayBrandScroll 32s linear infinite;
            will-change:transform;
        }

        .brand-showcase .brand-group{
            display:flex;
            flex:none;
            align-items:center;
            gap:0;
            list-style:none;
            padding:0;
            margin:0;
        }

        .brand-showcase .brand-logo{
            display:flex;
            align-items:center;
            justify-content:center;
            flex:none;
            width:220px;
            height:100px;
            padding:12px 22px;
            box-sizing:border-box;
        }

        .brand-showcase .brand-logo img{
            display:block;
            width:100%;
            height:76px;
            object-fit:contain;
            transition:transform .3s ease;
        }

        .brand-showcase .brand-logo img:hover{
            transform:scale(1.07);
        }

        .brand-showcase .brand-logo [hidden]{
            display:none!important;
        }

        .brand-showcase .brand-logo span{
            font-size:15px;
            color:#52677c;
        }

        @keyframes jayBrandScroll{
            to{
                transform:translateX(-50%);
            }
        }

        @media(max-width:700px){

            .brand-showcase{
                padding:24px 0!important;
            }

            .brand-showcase .brand-logo{
                width:154px;
                height:76px;
                padding:10px 16px;
            }

            .brand-showcase .brand-logo img{
                height:54px;
            }

            .brand-showcase .brand-track{
                animation-duration:26s;
            }
        }

        @media(prefers-reduced-motion:reduce){

            .brand-showcase .brand-track{
                animation:none;
            }

            .brand-showcase .brand-window{
                overflow-x:auto;
                mask-image:none;
            }

            .brand-showcase .brand-group[aria-hidden=true]{
                display:none;
            }
        }
    `;

    document.head.appendChild(style);

    const init=()=>{
        const old=document.querySelector('.trust');

        if(!old)return;

        const brands=[
            {
                name:'foodpanda',
                file:'foodpanda.webp'
            },
            {
                name:'JustMarkets',
                file:'justmarkets.webp'
            },
            {
                name:'ABeam Consulting',
                file:'abeam.webp'
            },
            {
                name:'The Coffee Bean & Tea Leaf',
                file:'coffeebean.webp'
            },
            {
                name:'ELTA Fans',
                file:'elta.webp'
            },
            {
                name:'NTT DATA',
                file:'nttdata.webp'
            }
        ];

        const logos=brands.map(brand=>`
            <li class="brand-logo">

                <img
                    src="assets/brands/${brand.file}"
                    alt="${esc(brand.name)}"
                    width="180"
                    height="76"
                    decoding="async"
                    onerror="this.hidden=true;this.nextElementSibling.hidden=false"
                >

                <span hidden>${esc(brand.name)}</span>

            </li>
        `).join('');

        const template=document.createElement('template');

        template.innerHTML=`
            <section
                class="trust wrap brand-showcase"
                aria-label="Trusted by organisations"
            >

                <small>TRUSTED BY ORGANISATIONS</small>

                <div class="brand-window">

                    <div class="brand-track">

                        <ul class="brand-group">
                            ${logos}
                        </ul>

                        <ul class="brand-group" aria-hidden="true">
                            ${logos}
                        </ul>

                    </div>

                </div>

            </section>
        `;

        old.replaceWith(template.content);
    };

    if(document.readyState==='loading'){
        document.addEventListener('DOMContentLoaded',init,{once:true});
    }else{
        init();
    }

})();

/* HERO MOBILE LAYOUT */
/* Automatic slideshow without visible controls */

(()=>{
    const style=document.createElement('style');

    style.textContent=`

        .hero .slidecontrols{
            display:none!important;
        }

        @media(max-width:800px){

            .hero .hero-copy .actions{
                display:flex;
                flex-direction:column;
                align-items:flex-start;
                gap:16px;
            }

            .hero .hero-copy{
                padding-bottom:45px;
            }

            .hero .hero-copy .actions .textlink{
                margin:0;
                align-self:flex-start;
            }
        }
    `;

    document.head.appendChild(style);
})();
