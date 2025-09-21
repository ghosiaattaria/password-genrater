
  (function(){
    /* ---------- Character pools ---------- */
    const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const LOWER = "abcdefghijklmnopqrstuvwxyz";
    const NUMBERS = "0123456789";
    const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.<>?/|\\`~";

    /* ---------- Elements ---------- */
    const passwordEl = document.getElementById('password');
    const copyBtn = document.getElementById('copyBtn');
    const toggleShow = document.getElementById('toggleShow');
    const lenRange = document.getElementById('lenRange');
    const lenVal = document.getElementById('lenVal');
    const upperCb = document.getElementById('upper');
    const lowerCb = document.getElementById('lower');
    const numbersCb = document.getElementById('numbers');
    const symbolsCb = document.getElementById('symbols');
    const generateBtn = document.getElementById('generateBtn');
    const clearBtn = document.getElementById('clearBtn');
    const meterBar = document.getElementById('meterBar');
    const strengthLabel = document.getElementById('strengthLabel');
    const entropyEl = document.getElementById('entropy');
    const quickCopy = document.getElementById('quickCopy');
    const showChars = document.getElementById('showChars');
    const quickButtons = document.querySelectorAll('[data-quick]');

    /* ---------- State ---------- */
    let currentPassword = "";
    let show = false;

    /* ---------- Helpers ---------- */
    function randomFrom(str){
      return str.charAt(Math.floor(Math.random() * str.length));
    }
    function shuffle(arr){
      for(let i = arr.length - 1; i > 0; i--){
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    function updateLenUI(){
      lenVal.textContent = lenRange.value;
    }

    /* ---------- Generate ---------- */
    function generate(){
      const len = parseInt(lenRange.value, 10);
      let pool = "";
      if (upperCb.checked) pool += UPPER;
      if (lowerCb.checked) pool += LOWER;
      if (numbersCb.checked) pool += NUMBERS;
      if (symbolsCb.checked) pool += SYMBOLS;

      // If no pool selected -> show warning and clear
      if (!pool){
        currentPassword = "";
        passwordEl.value = "";
        updateStrength("");
        return;
      }

      // Ensure at least one character from each selected set
      const required = [];
      if (upperCb.checked) required.push(randomFrom(UPPER));
      if (lowerCb.checked) required.push(randomFrom(LOWER));
      if (numbersCb.checked) required.push(randomFrom(NUMBERS));
      if (symbolsCb.checked) required.push(randomFrom(SYMBOLS));

      const remaining = Math.max(0, len - required.length);
      const result = required.slice();
      for (let i=0;i<remaining;i++){
        result.push(randomFrom(pool));
      }

      shuffle(result);
      currentPassword = result.join('');
      applyPasswordToUI();
      updateStrength(currentPassword);
    }

    /* ---------- Strength Estimation (entropy bits) ---------- */
    function estimateEntropy(pw){
      if (!pw) return 0;
      let pool = 0;
      if (/[A-Z]/.test(pw)) pool += 26;
      if (/[a-z]/.test(pw)) pool += 26;
      if (/[0-9]/.test(pw)) pool += 10;
      if (/[!@#$%^&*()\-_=+\[\]{};:,.<>?/|\\`~]/.test(pw)) pool += 32;
      // entropy = length * log2(pool)
      const entropy = Math.round(pw.length * Math.log2(pool || 1));
      return entropy;
    }

    function strengthForEntropy(e){
      if (e <= 40) return {label:'Weak', value:30, color:'#ef4444'};
      if (e <= 80) return {label:'Fair', value:60, color:'#f59e0b'};
      if (e <= 120) return {label:'Strong', value:85, color:'#10b981'};
      return {label:'Very Strong', value:100, color:'#059669'};
    }

    function updateStrength(pw){
      const e = estimateEntropy(pw);
      const s = strengthForEntropy(e);
      meterBar.style.width = s.value + '%';
      meterBar.style.background = s.color;
      strengthLabel.textContent = s.label;
      entropyEl.textContent = e + ' bits';
    }

    function applyPasswordToUI(){
      passwordEl.value = show ? currentPassword : mask(currentPassword);
    }

    function mask(str){
      if (!str) return '';
      return '•'.repeat(str.length);
    }

    /* ---------- Copy ---------- */
    function copyToClipboard(pw){
      if (!pw) return;
      navigator.clipboard.writeText(pw).then(()=>{
        // visual feedback
        copyBtn.textContent = 'Copied';
        setTimeout(()=> copyBtn.textContent = 'Copy', 1400);
      }).catch(()=>{
        alert('Copy failed — please copy manually.');
      });
    }

    /* ---------- Toggles visual classes ---------- */
    document.querySelectorAll('.toggle').forEach(label=>{
      const input = label.querySelector('input[type=checkbox]');
      function refresh(){ if (input.checked) label.classList.add('on'); else label.classList.remove('on'); }
      input.addEventListener('change', refresh);
      refresh();
    });

    /* ---------- Event bindings ---------- */
    lenRange.addEventListener('input', ()=>{
      updateLenUI();
    });

    toggleShow.addEventListener('click', ()=>{
      show = !show;
      toggleShow.textContent = show ? 'Hide' : 'Show';
      applyPasswordToUI();
    });

    generateBtn.addEventListener('click', generate);

    // auto-generate on first load
    window.addEventListener('load', ()=>{
      updateLenUI();
      generate();
    });

    clearBtn.addEventListener('click', ()=>{
      currentPassword = '';
      passwordEl.value = '';
      updateStrength('');
    });

    copyBtn.addEventListener('click', ()=> copyToClipboard(currentPassword));
    quickCopy.addEventListener('click', ()=> copyToClipboard(currentPassword));

    passwordEl.addEventListener('click', ()=>{ /* focus for selection */ passwordEl.select(); });

    // show characters used (modal-like alert)
    showChars.addEventListener('click', ()=>{
      if (!currentPassword) return alert('No password generated yet.');
      const used = [];
      if (/[A-Z]/.test(currentPassword)) used.push('Uppercase (A-Z)');
      if (/[a-z]/.test(currentPassword)) used.push('Lowercase (a-z)');
      if (/[0-9]/.test(currentPassword)) used.push('Numbers (0-9)');
      if (/[!@#$%^&*()\-_=+\[\]{};:,.<>?/|\\`~]/.test(currentPassword)) used.push('Symbols (!@#$...)');
      alert('Characters included:\\n' + used.join('\\n'));
    });

    // quick selection buttons
    quickButtons.forEach(btn=>{
      btn.addEventListener('click', ()=> {
        lenRange.value = btn.getAttribute('data-quick');
        updateLenUI();
      });
    });

    // Prevent deselecting all toggles by ensuring at least one remains checked
    [upperCb, lowerCb, numbersCb, symbolsCb].forEach(cb=>{
      cb.addEventListener('change', ()=>{
        const all = [upperCb, lowerCb, numbersCb, symbolsCb];
        const checked = all.filter(x=>x.checked).length;
        if (checked === 0){
          // re-enable the one user just turned off
          cb.checked = true;
          // small UI hint
          alert('Choose at least one character set.');
        }
      });
    });

  })();