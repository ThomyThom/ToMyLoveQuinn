document.addEventListener('DOMContentLoaded', () => {

    const fragments = document.querySelectorAll('.fragment');
    const body = document.body;
    const particlesContainer = document.querySelector('.particles');
    const startOverlay = document.getElementById('start-overlay');
    const startButton = document.getElementById('start-btn');
    const storyContainer = document.getElementById('story-container');
    const restartButton = document.getElementById('restart-btn');

    const WORD_ANIMATION_DELAY = 0.12; 
    const FADE_OUT_DURATION = 500; 

    // Armazenam o estado atual dos efeitos
    let currentBodyEffects = new Set();
    let currentFragmentEffects = new Set();

    const delay = (ms) => new Promise(res => setTimeout(res, ms));

    // Função setupWordAnimations (sem alterações)
    function setupWordAnimations() {
        fragments.forEach(fragment => {
            const effectString = fragment.dataset.effect || '';
            if (effectString.includes('text-slow-fade')) {
                fragment.dataset.animationTime = 1500; 
                return; 
            }
            const paragraphs = fragment.querySelectorAll('p');
            let totalDelay = 0.3; 
            paragraphs.forEach(p => {
                const text = p.textContent.trim(); 
                if (text.length === 0) return;
                const words = text.split(/\s+/);
                p.innerHTML = ''; 
                words.forEach(word => {
                    const span = document.createElement('span');
                    span.textContent = word; 
                    span.style.setProperty('--delay', `${totalDelay}s`);
                    p.appendChild(span);
                    p.appendChild(document.createTextNode(' ')); 
                    totalDelay += WORD_ANIMATION_DELAY;
                });
            });
            const totalAnimationTime = (totalDelay - WORD_ANIMATION_DELAY) * 1000 + 600;
            fragment.dataset.animationTime = totalAnimationTime;
        });
    }
    
    // Função createDust (sem alterações)
    function createDust(particleCount) {
        if (!particlesContainer) return;
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.top = `${Math.random() * 100}%`;
            const size = Math.random() * 2 + 1;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.opacity = Math.random() * 0.5 + 0.1;
            particle.style.animationDuration = `${Math.random() * 30 + 20}s`;
            particle.style.animationDelay = `${Math.random() * -50}s`;
            particlesContainer.appendChild(particle);
        }
    }

    // Função startStory (sem alterações)
    async function startStory() {
        let lastFragment = null;
        for (const fragment of fragments) {
            
            if (lastFragment) {
                lastFragment.classList.add('fading-out');
                await delay(FADE_OUT_DURATION); 
                lastFragment.classList.remove('active', 'fading-out');
                
                // Limpa apenas os efeitos de *texto* do fragmento anterior
                currentFragmentEffects.forEach(fx => lastFragment.classList.remove(fx));
            }
            
            const effectString = fragment.dataset.effect || 'none';
            updateEffects(effectString, fragment);
            
            fragment.classList.add('active');
            
            const textAnimationTime = parseFloat(fragment.dataset.animationTime) || 0;
            const pauseAfter = parseFloat(fragment.dataset.pause) || 1000;
            if (pauseAfter > 999999) {
                await delay(textAnimationTime); 
                break; 
            }
            await delay(textAnimationTime + pauseAfter);
            lastFragment = fragment;
        }
    }
    
    // [CORRIGIDO] Esta é a função com a correção
    function updateEffects(effectString, fragment) {
        const allNewEffects = new Set(effectString.split(' '));

        const newBodyEffects = new Set();
        const newFragmentEffects = new Set();
        
        // --- INÍCIO DA CORREÇÃO ---
        // 1. Traduz os nomes do data-effect para as classes CSS corretas
        allNewEffects.forEach(effectName => {
            if (effectName.startsWith('text-')) {
                newFragmentEffects.add(effectName);
            } else {
                // Adiciona a lógica de "tradução" que tinha sido perdida
                switch(effectName) {
                    case 'glow': 
                        newBodyEffects.add('glow-bg'); 
                        break;
                    case 'glow-strong': 
                        newBodyEffects.add('glow-bg'); // 'glow-strong' também precisa do 'glow-bg'
                        newBodyEffects.add('glow-strong-bg'); 
                        break;
                    case 'vignette': newBodyEffects.add('vignette'); break;
                    case 'subtle-vignette': newBodyEffects.add('subtle-vignette'); break;
                    case 'vignette-dark': newBodyEffects.add('vignette-dark'); break;
                    case 'shake-bg': newBodyEffects.add('shake-bg'); break;
                    case 'final': newBodyEffects.add('final-scene'); break;
                    case 'final-stay': 
                        newBodyEffects.add('final-scene'); // Também precisa de ambas as classes
                        newBodyEffects.add('final-scene-stay'); 
                        break;
                    // 'none' é tratado por defeito, não adicionando nada
                }
            }
        });
        // --- FIM DA CORREÇÃO ---

        // 2. Atualiza os efeitos do BODY (esta lógica de crossfade está correta)
        currentBodyEffects.forEach(oldFx => {
            if (!newBodyEffects.has(oldFx)) {
                body.classList.remove(oldFx);
            }
        });
        newBodyEffects.forEach(newFx => {
            if (!currentBodyEffects.has(newFx)) {
                body.classList.add(newFx);
            }
        });
        
        // 3. Atualiza os efeitos do FRAGMENTO (está correto)
        newFragmentEffects.forEach(newFx => {
            fragment.classList.add(newFx);
        });

        // 4. Salva o novo estado (está correto)
        currentBodyEffects = newBodyEffects;
        currentFragmentEffects = newFragmentEffects;
    }

    // 4. Iniciar tudo
    setupWordAnimations();
    createDust(70);
    
    startButton.addEventListener('click', () => {
        startOverlay.classList.add('hidden'); 
        storyContainer.classList.add('visible'); 
        startStory(); 
    }, { once: true });
    
    restartButton.addEventListener('click', () => {
        location.reload();
    });

});