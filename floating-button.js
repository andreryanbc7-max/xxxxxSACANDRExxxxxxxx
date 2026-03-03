(() => {
  const FLAG = "__SAC_KANBAN_FLOATING_ACTIVE__";
  if (window[FLAG]) return;
  Object.defineProperty(window, FLAG, {
    value: true,
    configurable: false,
    enumerable: false,
    writable: false,
  });

  const IDS = {
    root: "sac-kanban-floating-root",
    fab: "sac-kanban-floating-btn",
    overlay: "sac-kanban-floating-overlay",
    panel: "sac-kanban-floating-panel",
    close: "sac-kanban-floating-close",
    form: "sac-kanban-floating-form",
    nome: "sac-kanban-floating-nome",
    cpf: "sac-kanban-floating-cpf",
    cidade: "sac-kanban-floating-cidade",
    roteador: "sac-kanban-floating-roteador",
    onuGroup: "sac-kanban-floating-onu-group",
    onu: "sac-kanban-floating-onu",
    protocolo: "sac-kanban-floating-protocolo",
    problema: "sac-kanban-floating-problema",
    solucao: "sac-kanban-floating-solucao",
    save: "sac-kanban-floating-save",
  };

  const SYSTEM = {
    openFormBtn: "btnNovoAtendimento",
    modalForm: "modalForm",
    form: "formAtendimento",
    nome: "fieldNome",
    cpf: "fieldCpf",
    cidadeBusca: "fieldCidadeBusca",
    cidade: "fieldCidade",
    roteador: "fieldModeloRoteador",
    onu: "fieldModeloOnu",
    protocolo: "fieldProtocolo",
    status: "fieldStatus",
    problema: "fieldProblema",
    solucao: "fieldSolucao",
    saveBtn: "btnSalvar",
  };

  const ROUTERS_ONT = new Set(["ONT TP-Link", "ONT Huawei"]);

  const isOntRouter = (router) => ROUTERS_ONT.has(String(router || "").trim());
  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  const dispatchInputAndChange = (el) => {
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const setSystemValue = (id, value) => {
    const el = document.getElementById(id);
    if (!el) return false;
    el.value = value;
    dispatchInputAndChange(el);
    return true;
  };

  const systemAvailable = () => Boolean(document.getElementById(SYSTEM.form));

  const preencherESalvarNoSistema = async (payload) => {
    if (!systemAvailable()) return false;

    const openBtn = document.getElementById(SYSTEM.openFormBtn);
    if (openBtn) openBtn.click();
    await wait(100);

    const requiredElements = [
      SYSTEM.nome,
      SYSTEM.cpf,
      SYSTEM.cidade,
      SYSTEM.roteador,
      SYSTEM.protocolo,
      SYSTEM.problema,
      SYSTEM.solucao,
      SYSTEM.form,
      SYSTEM.saveBtn,
    ];
    if (requiredElements.some((id) => !document.getElementById(id))) return false;

    setSystemValue(SYSTEM.nome, payload.nome);
    setSystemValue(SYSTEM.cpf, payload.cpf);

    const cidadeBuscaEl = document.getElementById(SYSTEM.cidadeBusca);
    if (cidadeBuscaEl) {
      cidadeBuscaEl.value = payload.cidade;
      dispatchInputAndChange(cidadeBuscaEl);
    }
    setSystemValue(SYSTEM.cidade, payload.cidade);

    setSystemValue(SYSTEM.roteador, payload.roteador);
    if (isOntRouter(payload.roteador)) setSystemValue(SYSTEM.onu, "");
    else setSystemValue(SYSTEM.onu, payload.onu);

    setSystemValue(SYSTEM.protocolo, payload.protocolo);
    setSystemValue(SYSTEM.status, "novo");
    setSystemValue(SYSTEM.problema, payload.problema);
    setSystemValue(SYSTEM.solucao, payload.solucao);

    const saveBtn = document.getElementById(SYSTEM.saveBtn);
    saveBtn.click();
    await wait(120);

    const modalForm = document.getElementById(SYSTEM.modalForm);
    if (!modalForm) return true;
    const isClosed = getComputedStyle(modalForm).display === "none";
    return isClosed;
  };

  const createField = ({ label, input }) => {
    const wrap = document.createElement("div");
    wrap.className = "sac-kanban-floating-field";

    const labelEl = document.createElement("label");
    labelEl.className = "sac-kanban-floating-label";
    labelEl.setAttribute("for", input.id);
    labelEl.textContent = label;

    wrap.appendChild(labelEl);
    wrap.appendChild(input);
    return wrap;
  };

  const mount = () => {
    if (document.getElementById(IDS.root)) return true;
    const target = document.body || document.documentElement;
    if (!target) return false;

    const root = document.createElement("div");
    root.id = IDS.root;

    const style = document.createElement("style");
    style.textContent = `
      #${IDS.root}, #${IDS.root} * { box-sizing: border-box; font-family: "Segoe UI", Arial, sans-serif; }
      #${IDS.fab} {
        position: fixed;
        right: 18px;
        bottom: 18px;
        width: 60px;
        height: 60px;
        border: 1px solid rgba(77, 155, 255, 0.75);
        border-radius: 50%;
        background: linear-gradient(145deg, #0f1e3c 0%, #1a6cf5 100%);
        color: #e8f0fe;
        font: 700 13px/1 "Segoe UI", Arial, sans-serif;
        letter-spacing: .4px;
        cursor: pointer;
        z-index: 2147483647;
        box-shadow: 0 12px 30px rgba(0, 0, 0, .45), 0 0 0 1px rgba(77, 155, 255, .22) inset;
        transition: transform .18s ease, box-shadow .18s ease, filter .18s ease;
      }
      #${IDS.fab}:hover { transform: translateY(-2px); filter: brightness(1.08); }
      #${IDS.overlay} {
        position: fixed;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(5, 12, 24, .7);
        z-index: 2147483647;
        opacity: 0;
        pointer-events: none;
        transition: opacity .2s ease;
      }
      #${IDS.overlay}.open { opacity: 1; pointer-events: auto; }
      #${IDS.panel} {
        width: min(560px, 96vw);
        max-height: 92vh;
        overflow-y: auto;
        border: 1px solid rgba(77, 155, 255, .3);
        border-radius: 16px;
        background: linear-gradient(160deg, #0a1628 0%, #0d1f3c 100%);
        color: #e8f0fe;
        box-shadow: 0 24px 64px rgba(0, 0, 0, .7);
        padding: 18px;
        transform: translateY(10px) scale(.96);
        opacity: 0;
        transition: transform .2s ease, opacity .2s ease;
      }
      #${IDS.overlay}.open #${IDS.panel} { transform: translateY(0) scale(1); opacity: 1; }
      #${IDS.close} {
        float: right;
        width: 32px;
        height: 32px;
        border: 1px solid rgba(77, 155, 255, .45);
        border-radius: 8px;
        background: rgba(255,255,255,.04);
        color: #c7dbff;
        cursor: pointer;
      }
      #${IDS.panel} h2 { margin: 0 0 14px; font-size: 20px; font-weight: 700; }
      #${IDS.form} { display: grid; gap: 10px; }
      .sac-kanban-floating-field { display: grid; gap: 6px; }
      .sac-kanban-floating-label { font-size: 12px; color: #8ba3cc; text-transform: uppercase; letter-spacing: .4px; }
      .sac-kanban-floating-input {
        width: 100%;
        min-height: 40px;
        border: 1px solid rgba(77, 155, 255, .2);
        border-radius: 10px;
        background: #071020;
        color: #e8f0fe;
        padding: 9px 12px;
      }
      .sac-kanban-floating-input:focus { outline: none; border-color: #1a6cf5; box-shadow: 0 0 0 3px rgba(26,108,245,.25); }
      .sac-kanban-floating-textarea { min-height: 90px; resize: vertical; }
      #${IDS.save} {
        margin-top: 4px;
        min-height: 42px;
        border: 0;
        border-radius: 10px;
        background: #1a6cf5;
        color: #fff;
        font-weight: 700;
        cursor: pointer;
      }
    `;

    const fab = document.createElement("button");
    fab.id = IDS.fab;
    fab.type = "button";
    fab.textContent = "SAC";

    const overlay = document.createElement("div");
    overlay.id = IDS.overlay;

    const panel = document.createElement("div");
    panel.id = IDS.panel;

    const closeBtn = document.createElement("button");
    closeBtn.id = IDS.close;
    closeBtn.type = "button";
    closeBtn.textContent = "x";
    closeBtn.setAttribute("aria-label", "Fechar");

    const title = document.createElement("h2");
    title.textContent = "Cadastrar Cliente";

    const form = document.createElement("form");
    form.id = IDS.form;
    form.noValidate = true;

    const nome = document.createElement("input");
    nome.id = IDS.nome;
    nome.className = "sac-kanban-floating-input";
    nome.required = true;
    nome.placeholder = "Nome completo";

    const cpf = document.createElement("input");
    cpf.id = IDS.cpf;
    cpf.className = "sac-kanban-floating-input";
    cpf.required = true;
    cpf.placeholder = "000.000.000-00";

    const cidade = document.createElement("input");
    cidade.id = IDS.cidade;
    cidade.className = "sac-kanban-floating-input";
    cidade.required = true;
    cidade.placeholder = "Cidade";

    const roteador = document.createElement("select");
    roteador.id = IDS.roteador;
    roteador.className = "sac-kanban-floating-input";
    roteador.required = true;
    [
      ["", "Selecione o roteador..."],
      ["TP-Link", "TP-Link"],
      ["ONT TP-Link", "ONT TP-Link"],
      ["ONT Huawei", "ONT Huawei"],
      ["D-Link", "D-Link"],
      ["Huawei", "Huawei"],
      ["Multilaser LTE", "Multilaser LTE"],
    ].forEach(([value, text]) => {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = text;
      roteador.appendChild(opt);
    });

    const onuGroup = document.createElement("div");
    onuGroup.id = IDS.onuGroup;
    onuGroup.className = "sac-kanban-floating-field";
    const onuLabel = document.createElement("label");
    onuLabel.className = "sac-kanban-floating-label";
    onuLabel.textContent = "ONU";
    onuLabel.setAttribute("for", IDS.onu);
    const onu = document.createElement("select");
    onu.id = IDS.onu;
    onu.className = "sac-kanban-floating-input";
    [
      ["", "Selecione a ONU..."],
      ["Huawei", "Huawei"],
      ["Cianet", "Cianet"],
      ["Datacom", "Datacom"],
      ["Datacom Grande", "Datacom Grande"],
      ["FiberHome", "FiberHome"],
    ].forEach(([value, text]) => {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = text;
      onu.appendChild(opt);
    });
    onuGroup.appendChild(onuLabel);
    onuGroup.appendChild(onu);

    const protocolo = document.createElement("input");
    protocolo.id = IDS.protocolo;
    protocolo.className = "sac-kanban-floating-input";
    protocolo.required = true;
    protocolo.placeholder = "Numero do protocolo";

    const problema = document.createElement("textarea");
    problema.id = IDS.problema;
    problema.className = "sac-kanban-floating-input sac-kanban-floating-textarea";
    problema.required = true;
    problema.placeholder = "Descreva o problema";

    const solucao = document.createElement("textarea");
    solucao.id = IDS.solucao;
    solucao.className = "sac-kanban-floating-input sac-kanban-floating-textarea";
    solucao.required = true;
    solucao.placeholder = "Descreva a solucao";

    const save = document.createElement("button");
    save.id = IDS.save;
    save.type = "submit";
    save.textContent = "Salvar";

    const updateOnuRule = () => {
      const router = String(roteador.value || "");
      const requiresOnu = router && !isOntRouter(router);
      onu.required = Boolean(requiresOnu);
      onuGroup.style.display = requiresOnu ? "" : "none";
      if (!requiresOnu) onu.value = "";
    };
    roteador.addEventListener("change", updateOnuRule);
    updateOnuRule();

    form.appendChild(createField({ label: "Nome", input: nome }));
    form.appendChild(createField({ label: "CPF", input: cpf }));
    form.appendChild(createField({ label: "Cidade", input: cidade }));
    form.appendChild(createField({ label: "Roteador", input: roteador }));
    form.appendChild(onuGroup);
    form.appendChild(createField({ label: "Protocolo", input: protocolo }));
    form.appendChild(createField({ label: "Problema", input: problema }));
    form.appendChild(createField({ label: "Solucao", input: solucao }));
    form.appendChild(save);

    panel.appendChild(closeBtn);
    panel.appendChild(title);
    panel.appendChild(form);
    overlay.appendChild(panel);
    root.appendChild(style);
    root.appendChild(fab);
    root.appendChild(overlay);
    target.appendChild(root);

    const openPanel = () => {
      overlay.classList.add("open");
      window.setTimeout(() => nome.focus(), 40);
    };
    const closePanel = () => {
      overlay.classList.remove("open");
      fab.focus();
    };

    fab.addEventListener("click", () => {
      if (overlay.classList.contains("open")) closePanel();
      else openPanel();
    });
    closeBtn.addEventListener("click", closePanel);
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closePanel();
    });
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape" && overlay.classList.contains("open")) closePanel();
      },
      true
    );

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const payload = {
        nome: nome.value.trim(),
        cpf: cpf.value.trim(),
        cidade: cidade.value.trim(),
        roteador: roteador.value,
        onu: onu.value,
        protocolo: protocolo.value.trim(),
        problema: problema.value.trim(),
        solucao: solucao.value.trim(),
      };

      const ok = await preencherESalvarNoSistema(payload);
      if (!ok) {
        console.warn("Nao foi possivel salvar automaticamente nesta pagina. Abra o SAC e tente novamente.");
        chrome.runtime.sendMessage({ type: "OPEN_SAC_KANBAN" });
        return;
      }

      console.log("Cliente salvo com sucesso");
      form.reset();
      updateOnuRule();
      closePanel();
    });

    return true;
  };

  const boot = () => {
    if (mount()) return;
    const root = document.documentElement;
    if (!root) return;
    const observer = new MutationObserver(() => {
      if (mount()) observer.disconnect();
    });
    observer.observe(root, { childList: true, subtree: true });
    window.setTimeout(() => observer.disconnect(), 10000);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
