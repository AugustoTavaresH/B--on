// ── animação de fundo (partículas) ──────────
(function () {
  const canvas = document.getElementById('c');
  const ctx    = canvas.getContext('2d');

  let W, H;
  const COUNT       = 68;
  const LINK_DIST   = 145;
  const REPEL_DIST  = 110;
  const REPEL_STR   = 0.55;
  const BASE_SPEED  = 0.22;

  const mouse = { x: -9999, y: -9999 };
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  let nodes = [];

  function makeNode() {
    const a = Math.random() * Math.PI * 2;
    const s = BASE_SPEED * (0.5 + Math.random() * 0.7);
    return {
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      r:  0.9 + Math.random() * 1.3,
    };
  }

  function init() { nodes = Array.from({ length: COUNT }, makeNode); }

  function tick() {
    ctx.clearRect(0, 0, W, H);

    for (const n of nodes) {
      const dx   = n.x - mouse.x;
      const dy   = n.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < REPEL_DIST && dist > 0) {
        const f = (1 - dist / REPEL_DIST) * REPEL_STR;
        n.vx += (dx / dist) * f;
        n.vy += (dy / dist) * f;
      }

      const spd = Math.sqrt(n.vx * n.vx + n.vy * n.vy) || 0.001;
      const cap = BASE_SPEED * 4;
      if (spd > cap) { n.vx = n.vx / spd * cap; n.vy = n.vy / spd * cap; }
      n.vx += (n.vx / spd) * (BASE_SPEED - spd) * 0.006;
      n.vy += (n.vy / spd) * (BASE_SPEED - spd) * 0.006;

      n.x += n.vx;
      n.y += n.vy;

      if (n.x < -20)   n.x = W + 20;
      if (n.x > W + 20) n.x = -20;
      if (n.y < -20)   n.y = H + 20;
      if (n.y > H + 20) n.y = -20;
    }

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK_DIST) {
          const a = (1 - d / LINK_DIST) * 0.22;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(255,255,255,${a})`;
          ctx.lineWidth   = 0.45;
          ctx.stroke();
        }
      }
    }

    for (const n of nodes) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      ctx.fill();
    }

    requestAnimationFrame(tick);
  }

  resize();
  init();
  tick();
  window.addEventListener('resize', resize);
})();

// ── máscaras simples de cpf e telefone ──────
document.getElementById('cpf').addEventListener('input', function (e) {
  let v = e.target.value.replace(/\D/g, '').slice(0, 11);
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  e.target.value = v;
});

document.getElementById('telefone').addEventListener('input', function (e) {
  let v = e.target.value.replace(/\D/g, '').slice(0, 11);
  v = v.replace(/^(\d{2})(\d)/, '($1) $2');
  v = v.replace(/(\d{5})(\d{1,4})$/, '$1-$2');
  e.target.value = v;
});

// ── validação ────────────────────────────────
function setError(fieldId, message) {
  const field = document.getElementById(fieldId).closest('.field');
  const errEl = document.getElementById('err-' + fieldId);
  field.classList.add('has-error');
  errEl.textContent = message;
}

function clearError(fieldId) {
  const field = document.getElementById(fieldId).closest('.field');
  const errEl = document.getElementById('err-' + fieldId);
  field.classList.remove('has-error');
  errEl.textContent = '';
}

function isValidCPF(cpf) {
  const digits = cpf.replace(/\D/g, '');
  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false; // todos os dígitos iguais

  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(digits[i]) * (10 - i);
  let check1 = (sum * 10) % 11;
  if (check1 === 10) check1 = 0;
  if (check1 !== parseInt(digits[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(digits[i]) * (11 - i);
  let check2 = (sum * 10) % 11;
  if (check2 === 10) check2 = 0;
  if (check2 !== parseInt(digits[10])) return false;

  return true;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidNome(nome) {
  // só letras (com acentos) e espaços, sem números ou símbolos
  return /^[A-Za-zÀ-ÖØ-öø-ÿ]+(\s[A-Za-zÀ-ÖØ-öø-ÿ]+)+$/.test(nome.trim());
}

// ── validação por campo (usadas no submit e em tempo real) ──
function validateNomeField() {
  const nome = document.getElementById('nome_completo').value.trim();

  if (nome.length === 0) {
    setError('nome_completo', 'Informe o nome completo');
    return false;
  }
  if (nome.length > 60) {
    setError('nome_completo', 'Máximo de 60 caracteres');
    return false;
  }
  if (!isValidNome(nome)) {
    setError('nome_completo', 'Use apenas letras e espaços, sem números ou símbolos');
    return false;
  }
  clearError('nome_completo');
  return true;
}

function validateCpfField() {
  const cpf = document.getElementById('cpf').value;

  if (!isValidCPF(cpf)) {
    setError('cpf', 'CPF inválido');
    return false;
  }
  clearError('cpf');
  return true;
}

function validateEmailField() {
  const email = document.getElementById('email').value.trim();

  if (email.length === 0) {
    setError('email', 'Informe o e-mail');
    return false;
  }
  if (email.length > 50) {
    setError('email', 'Máximo de 50 caracteres');
    return false;
  }
  if (!isValidEmail(email)) {
    setError('email', 'E-mail inválido');
    return false;
  }
  clearError('email');
  return true;
}

function validateLoginField() {
  const login = document.getElementById('user_login').value.trim();

  if (login.length < 3 || login.length > 20) {
    setError('user_login', 'Deve ter entre 3 e 20 caracteres');
    return false;
  }
  if (/\s/.test(login)) {
    setError('user_login', 'Não pode conter espaços');
    return false;
  }
  clearError('user_login');
  return true;
}

function validateSenhaField() {
  const senha = document.getElementById('senha').value;

  if (senha.length < 8 || senha.length > 50) {
    setError('senha', 'Deve ter entre 8 e 50 caracteres');
    return false;
  }
  if (!/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(senha)) {
    setError('senha', 'Deve conter ao menos 1 letra');
    return false;
  }
  if (!/\d/.test(senha)) {
    setError('senha', 'Deve conter ao menos 1 número');
    return false;
  }
  const especiais = (senha.match(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9]/g) || []).length;
  if (especiais < 1) {
    setError('senha', 'Deve conter ao menos 1 caracteres especiais');
    return false;
  }
  clearError('senha');
  return true;
}

function validateForm() {
  const nomeOk = validateNomeField();
  const cpfOk = validateCpfField();
  const emailOk = validateEmailField();
  const loginOk = validateLoginField();
  const senhaOk = validateSenhaField();

  const confirmar = document.getElementById('confirmar_senha').value;
  if (confirmar.length === 0) {
    setError('confirmar_senha', 'Confirme a senha');
  } else {
    checkPasswordsMatch();
  }
  const confirmarOk = !document.getElementById('confirmar_senha')
    .closest('.field').classList.contains('has-error');

  return nomeOk && cpfOk && emailOk && loginOk && senhaOk && confirmarOk;
}

// ── conferência de senha em tempo real ──────
function checkPasswordsMatch() {
  const senha = document.getElementById('senha').value;
  const confirmar = document.getElementById('confirmar_senha').value;

  if (confirmar.length === 0) {
    clearError('confirmar_senha');
    return;
  }

  if (confirmar !== senha) {
    setError('confirmar_senha', 'As senhas não coincidem');
  } else {
    clearError('confirmar_senha');
  }
}

document.getElementById('nome_completo').addEventListener('input', function () {
  if (document.getElementById('nome_completo').parentElement.classList.contains('has-error') || this.value.trim().length > 0) {
    validateNomeField();
  }
});

document.getElementById('cpf').addEventListener('input', validateCpfField);

document.getElementById('email').addEventListener('input', function () {
  if (this.value.trim().length > 0) validateEmailField();
  else clearError('email');
});

document.getElementById('user_login').addEventListener('input', function () {
  if (this.value.trim().length > 0) validateLoginField();
  else clearError('user_login');
});

document.getElementById('senha').addEventListener('input', function () {
  if (this.value.length > 0) validateSenhaField();
  else clearError('senha');
  checkPasswordsMatch();
});

document.getElementById('confirmar_senha').addEventListener('input', checkPasswordsMatch);

// ── envio (placeholder, o backend recebe o payload no formato esperado) ──
document.getElementById('form-admin').addEventListener('submit', function (e) {
  e.preventDefault();

  if (!validateForm()) return;

  const dados = {
    nome_completo: document.getElementById('nome_completo').value.trim(),
    cpf: document.getElementById('cpf').value,
    email: document.getElementById('email').value.trim(),
    telefone: document.getElementById('telefone').value || null,
    user_login: document.getElementById('user_login').value.trim(),
    tipo_usuario: 'administrador',
    senha: document.getElementById('senha').value
  };

  console.log('payload pronto para envio:', dados);
  // TODO: enviar `dados` para o endpoint de criação do administrador
});