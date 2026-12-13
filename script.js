(() => {
  const SERVICE_META = {
    consultation: {
      label: 'Бесплатная консультация (наша фишка)',
      selectValue: 'Бесплатная консультация',
      time: 'Бесплатная консультация 24/7 · Переход к контактам',
      hideCleaningExtra: false,
      hideVisitExtra: false,
      priceNotePrefix: '',
      redirectToContacts: true,
    },
    maintenance: {
      label: 'Чистка от пыли и замена термопасты всего ПК',
      selectValue: 'Чистка от пыли и замена термопасты (2 000 ₽)',
      time: 'Полная гарантия 7 дней · Гарантия на бесплатную работу 30 дней',
      hideCleaningExtra: true,
      hideVisitExtra: false,
      priceNotePrefix: '',
      redirectToContacts: false,
    },
    repair: {
      label: 'Диагностика в мастерской (м. Пушкинская)',
      selectValue: 'Диагностика в мастерской (0 ₽)',
      time: 'Бесплатно при визите в мастерскую (м. Пушкинская)',
      hideCleaningExtra: false,
      hideVisitExtra: false,
      priceNotePrefix: '',
      redirectToContacts: false,
    },
    visit_diag: {
      label: 'Диагностика на выезде (по СПб)',
      selectValue: 'Диагностика на выезде (700 ₽)',
      time: 'Выезд мастера по СПб + диагностика на месте',
      hideCleaningExtra: false,
      hideVisitExtra: true,
      priceNotePrefix: '',
      redirectToContacts: false,
    },
    build: {
      label: 'Сборка ПК под заказ',
      selectValue: 'Сборка ПК под заказ (от 1 500 ₽)',
      time: 'Полная гарантия 7 дней · Гарантия на бесплатную работу 30 дней',
      hideCleaningExtra: false,
      hideVisitExtra: false,
      priceNotePrefix: 'от ',
      redirectToContacts: false,
    },
  };

  const state = {
    serviceKey: 'build',
    basePrice: 1500,
  };

  const formatRub = (value) => `${value.toLocaleString('ru-RU')} ₽`;

  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const presetTabs = document.querySelectorAll('.preset-tab');
  const cleaningExtraRow = document.getElementById('cleaningExtraRow');
  const visitExtraRow = document.getElementById('visitExtraRow');
  const extraCheckboxes = document.querySelectorAll('.extra-checkbox');
  const calcTotalEl = document.getElementById('calcTotal');
  const calcTimeEl = document.getElementById('calcTime');
  const calcBreakdownEl = document.getElementById('calcBreakdown');
  const applyCalcBtn = document.getElementById('applyCalcBtn');

  const serviceLinks = document.querySelectorAll('.service-link[data-preset]');

  const requestForm = document.getElementById('requestForm');
  const serviceSelect = document.getElementById('serviceType');
  const clientName = document.getElementById('clientName');
  const clientContact = document.getElementById('clientContact');
  const clientDetails = document.getElementById('clientDetails');
  const copyPreviewBtn = document.getElementById('copyPreviewBtn');
  const formResult = document.getElementById('formResult');
  const formPreview = document.getElementById('formPreview');
  const tgSendLink = document.getElementById('tgSendLink');
  const sakuraImg = document.getElementById('sakuraImg');
  const sakuraToggleBtn = document.getElementById('sakuraToggleBtn');

  if (sakuraImg && sakuraToggleBtn) {
    sakuraToggleBtn.addEventListener('click', () => {
      const showingOutside = sakuraToggleBtn.dataset.view !== 'inside';
      sakuraImg.src = showingOutside ? sakuraImg.dataset.inside : sakuraImg.dataset.outside;
      sakuraToggleBtn.dataset.view = showingOutside ? 'inside' : 'outside';
      sakuraToggleBtn.textContent = showingOutside ? 'Вид снаружи' : 'Вид внутри';
    });
  }

  if (burgerBtn && mobileMenu) {
    burgerBtn.addEventListener('click', () => {
      const expanded = burgerBtn.getAttribute('aria-expanded') === 'true';
      burgerBtn.setAttribute('aria-expanded', String(!expanded));
      mobileMenu.hidden = expanded;
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        burgerBtn.setAttribute('aria-expanded', 'false');
        mobileMenu.hidden = true;
      });
    });
  }

  function getSelectedExtras(meta) {
    const selected = [];
    extraCheckboxes.forEach((box) => {
      if (meta.hideCleaningExtra && box.dataset.key === 'cleaning') {
        box.checked = false;
        return;
      }
      if (meta.hideVisitExtra && box.dataset.key === 'visit') {
        box.checked = false;
        return;
      }
      if (box.checked) {
        selected.push({
          label: box.dataset.label || '',
          price: Number(box.value) || 0,
        });
      }
    });
    return selected;
  }

  function renderCalculator() {
    const meta = SERVICE_META[state.serviceKey];
    if (cleaningExtraRow) {
      cleaningExtraRow.hidden = meta.hideCleaningExtra;
    }
    if (visitExtraRow) {
      visitExtraRow.hidden = meta.hideVisitExtra;
    }

    const extras = getSelectedExtras(meta);
    const extrasSum = extras.reduce((acc, item) => acc + item.price, 0);
    const total = state.basePrice + extrasSum;

    if (state.serviceKey === 'consultation') {
      calcTotalEl.textContent = '0 ₽ (Бесплатно)';
    } else {
      calcTotalEl.textContent = `${meta.priceNotePrefix}${formatRub(total)}`;
    }
    calcTimeEl.textContent = meta.time;

    const lines = [
      state.serviceKey === 'consultation'
        ? `${meta.label} — 0 ₽ (бесплатно)`
        : `${meta.label} — ${formatRub(state.basePrice)}`,
    ];
    extras.forEach((item) => {
      lines.push(`${item.label} (+${formatRub(item.price)})`);
    });

    calcBreakdownEl.innerHTML = '';
    lines.forEach((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      calcBreakdownEl.appendChild(li);
    });

    return { total, lines, meta };
  }

  function selectServicePreset(key, shouldScrollIfConsult = false) {
    const targetTab = Array.from(presetTabs).find((tab) => tab.dataset.service === key);
    if (!targetTab) return;

    presetTabs.forEach((tab) => tab.classList.remove('is-active'));
    targetTab.classList.add('is-active');
    state.serviceKey = key;
    state.basePrice = Number(targetTab.dataset.base) || 0;
    const { meta } = renderCalculator();

    if (shouldScrollIfConsult && meta.redirectToContacts) {
      if (serviceSelect) {
        serviceSelect.value = meta.selectValue;
      }
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  presetTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      selectServicePreset(tab.dataset.service, true);
    });
  });

  serviceLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const preset = link.dataset.preset;
      if (preset) selectServicePreset(preset, false);
    });
  });

  extraCheckboxes.forEach((box) => {
    box.addEventListener('change', renderCalculator);
  });

  if (applyCalcBtn) {
    applyCalcBtn.addEventListener('click', () => {
      const { total, lines, meta } = renderCalculator();
      if (serviceSelect) {
        serviceSelect.value = meta.selectValue;
      }
      if (clientDetails) {
        const calcSummary = [
          'Расчёт из калькулятора:',
          ...lines.map((l) => `- ${l}`),
          state.serviceKey === 'consultation'
            ? 'Формат: Бесплатная консультация (0 ₽)'
            : `Ориентировочно: ${meta.priceNotePrefix}${formatRub(total)}`,
          '',
          'Комментарий по ПК / задаче: ',
        ].join('\n');
        clientDetails.value = calcSummary;
        clientDetails.focus();
      }
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  function buildRequestMessage() {
    const name = clientName?.value.trim() || 'Не указано';
    const contact = clientContact?.value.trim() || 'Не указано';
    const service = serviceSelect?.value || 'Бесплатная консультация';
    const details = clientDetails?.value.trim() || 'Нужна консультация';

    return [
      'Новая заявка — Трейсер Компьютерс',
      `Имя: ${name}`,
      `Контакт: ${contact}`,
      `Услуга: ${service}`,
      `Детали:\n${details}`,
    ].join('\n');
  }

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }

  const WEB3FORMS_KEY = 'd981d70e-01c7-4723-8192-49bc872f3e0a';
  const submitBtn = document.getElementById('submitBtn');
  const botcheckInput = document.getElementById('botcheck');
  const formResultTitle = document.getElementById('formResultTitle');
  const formResultStatus = document.getElementById('formResultStatus');
  const maxSendLink = document.getElementById('maxSendLink');
  const resultHint = document.getElementById('resultHint');
  const channelBtns = document.querySelectorAll('.channel-btn');

  let preferredChannel = 'max';

  function updateChannelButtons() {
    channelBtns.forEach((btn) => {
      const isSelected = btn.dataset.channel === preferredChannel;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    if (maxSendLink && tgSendLink) {
      maxSendLink.classList.toggle('btn-primary', preferredChannel === 'max');
      maxSendLink.classList.toggle('btn-ghost', preferredChannel !== 'max');
      tgSendLink.classList.toggle('btn-primary', preferredChannel === 'tg');
      tgSendLink.classList.toggle('btn-ghost', preferredChannel !== 'tg');
    }

    if (resultHint) {
      resultHint.textContent =
        preferredChannel === 'max'
          ? 'Текст заявки уже скопирован — в MAX просто откройте диалог и нажмите «Вставить».'
          : 'Нажмите «Отправить в Telegram» — текст заявки подставится в чат автоматически (либо отправьте в MAX).';
    }
  }

  channelBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      preferredChannel = btn.dataset.channel === 'tg' ? 'tg' : 'max';
      updateChannelButtons();
    });
  });

  if (maxSendLink) {
    maxSendLink.addEventListener('click', async () => {
      const message = buildRequestMessage();
      await copyToClipboard(message);
    });
  }

  function showPreview(titleText = 'Заявка готова!', statusText = 'Выберите MAX или Telegram ниже') {
    const message = buildRequestMessage();
    if (formResultTitle) formResultTitle.textContent = titleText;
    if (formResultStatus) formResultStatus.textContent = statusText;
    if (formPreview) formPreview.textContent = message;
    if (formResult) formResult.hidden = false;
    if (tgSendLink) {
      const encoded = encodeURIComponent(message);
      tgSendLink.href = `https://t.me/Treiserrr?text=${encoded}`;
    }
    updateChannelButtons();
    return message;
  }

  if (requestForm) {
    requestForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (botcheckInput?.checked) return;

      if (!clientName.value.trim() || !clientContact.value.trim() || !clientDetails.value.trim()) {
        const missingField = [clientName, clientContact, clientDetails].find((el) => !el.value.trim());
        missingField?.focus();
        missingField?.reportValidity();
        return;
      }

      const message = showPreview(
        'Заявка сформирована!',
        'Отправляем на почту и готовим MAX / Telegram...',
      );
      await copyToClipboard(message);

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправка...';
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          signal: controller.signal,
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: `Новая заявка (${serviceSelect?.value || 'ПК'}) — Трейсер Компьютерс`,
            from_name: 'Трейсер Компьютерс (сайт)',
            name: clientName.value.trim(),
            contact: clientContact.value.trim(),
            service: serviceSelect?.value || 'Бесплатная консультация',
            preferred_channel: preferredChannel === 'max' ? 'MAX' : 'Telegram',
            message: clientDetails.value.trim(),
            botcheck: false,
          }),
        });

        const rawText = await response.text();
        let result = {};
        try {
          result = JSON.parse(rawText);
        } catch {
          result = {};
        }

        if (response.ok && result.success) {
          showPreview('Заявка отправлена!', 'Письмо доставлено · можно продублировать в MAX или Telegram');
        } else {
          showPreview('Заявка сформирована!', 'Отправьте в MAX или Telegram');
        }
      } catch {
        showPreview('Заявка сформирована!', 'Выберите удобный способ: MAX (без VPN) или Telegram');
      } finally {
        clearTimeout(timeoutId);
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Отправить заявку';
        }
      }
    });
  }

  if (copyPreviewBtn) {
    copyPreviewBtn.addEventListener('click', async () => {
      const message = showPreview();
      const ok = await copyToClipboard(message);
      copyPreviewBtn.textContent = ok ? 'Текст скопирован!' : 'Текст сформирован ниже';
      setTimeout(() => {
        copyPreviewBtn.textContent = 'Скопировать текст';
      }, 2200);
    });
  }

  renderCalculator();
})();
