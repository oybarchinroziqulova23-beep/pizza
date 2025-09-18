const PRICES = {
      base: { "25": 25000, "30": 32000, "35": 40000 }, // asosiy narxlar so'mda
      crustExtra: { "Yupqa": 0, "O'rtacha": 2000, "Qalin": 3500 },
      topping: 1500,
      extra: 2000
    };

    const form = document.getElementById('orderForm');
    const crustGroup = document.getElementById('crustGroup');
    const sizeGroup = document.getElementById('sizeGroup');
    const previewBtn = document.getElementById('previewBtn');
    const sumCrust = document.getElementById('sumCrust');
    const sumSize = document.getElementById('sumSize');
    const sumToppings = document.getElementById('sumToppings');
    const sumExtras = document.getElementById('sumExtras');
    const sumQty = document.getElementById('sumQty');
    const sumTotal = document.getElementById('sumTotal');
    const formErrors = document.getElementById('formErrors');

    function setupOptionToggles(container){
      const labels = container.querySelectorAll('.option');
      labels.forEach(label=>{
        const input = label.querySelector('input');

        if(input.checked) label.classList.add('selected');

        label.addEventListener('click', (e)=>{
          
          if(input.type === 'radio'){
            labels.forEach(l=>l.classList.remove('selected'));
            label.classList.add('selected');
            input.checked = true;
          } else if(input.type === 'checkbox'){

            input.checked = !input.checked;
            label.classList.toggle('selected', input.checked);
          }
          updateSummary();
        });
        input.addEventListener('change', ()=> {
          if(input.type === 'radio'){
            labels.forEach(l=>l.classList.remove('selected'));
            if(input.checked) label.classList.add('selected');
          } else {
            label.classList.toggle('selected', input.checked);
          }
          updateSummary();
        });
      });
    }

    setupOptionToggles(crustGroup);
    setupOptionToggles(sizeGroup);
    document.querySelectorAll('fieldset .checkbox-inline, #crustGroup + .row').forEach(()=>{});
    document.querySelectorAll('input[name="topping"], input[name="extra"]').forEach(inp=>{
      const label = inp.closest('.option');
      if(inp.checked) label && label.classList.add('selected');
      label && label.addEventListener('click', (e)=>{
        inp.checked = !inp.checked;
        label.classList.toggle('selected', inp.checked);
        updateSummary();
      });
      inp.addEventListener('change', updateSummary);
    });

    document.getElementById('quantity').addEventListener('input', updateSummary);

    function calculatePrice(){
      const size = form.elements['size'].value || '25';
      const crust = form.elements['crust'].value || 'Yupqa';
      const qty = Math.max(1, parseInt(document.getElementById('quantity').value) || 1);

      let total = PRICES.base[size] || PRICES.base['25'];
      total += PRICES.crustExtra[crust] || 0;

      const toppings = Array.from(form.querySelectorAll('input[name="topping"]:checked')).map(i=>i.value);
      total += toppings.length * PRICES.topping;

      const extras = Array.from(form.querySelectorAll('input[name="extra"]:checked')).map(i=>i.value);
      total += extras.length * PRICES.extra;

      total *= qty;

      return { total, size, crust, toppings, extras, qty };
    }

    function updateSummary(){
      const { total, size, crust, toppings, extras, qty } = calculatePrice();
      sumCrust.textContent = crust;
      sumSize.textContent = size + ' cm';
      sumToppings.textContent = toppings.length ? toppings.join(', ') : '—';
      sumExtras.textContent = extras.length ? extras.join(', ') : '—';
      sumQty.textContent = qty;
      sumTotal.textContent = formatCurrency(total);
    }

    function formatCurrency(n){
      return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
    }

    previewBtn.addEventListener('click', (e)=>{
      clearErrors();
      const validation = validateForm();
      if(!validation.ok){
        showErrors(validation.errors);
        return;
      }
      showOrderModal();
    });

    form.addEventListener('submit', function(e){
      e.preventDefault();
      clearErrors();
      const validation = validateForm();
      if(!validation.ok){
        showErrors(validation.errors);
        return;
      }

      const { total, size, crust, toppings, extras, qty } = calculatePrice();
      const order = {
        name: form.elements['name'].value.trim(),
        phone: form.elements['phone'].value.trim(),
        address: form.elements['address'].value.trim(),
        crust, size, toppings, extras, qty, total
      };

      showConfirmation(order);

    });

    function validateForm(){
      const errors = [];
      const name = form.elements['name'].value.trim();
      const phone = form.elements['phone'].value.trim();
      if(!name) errors.push({ field:'name', msg:"Ismni kiriting." });
      if(!phone) errors.push({ field:'phone', msg:"Telefon raqamini kiriting." });

      const phoneDigits = phone.replace(/\D/g,'');
      if(phoneDigits.length < 9) errors.push({ field:'phone', msg:"Telefon raqami yetarli emas." });

      return { ok: errors.length === 0, errors };
    }

    function showErrors(errors){

      formErrors.innerHTML = '';
      errors.forEach(err=>{
        const el = document.getElementById(err.field);
        if(el) el.classList.add('error');
        const p = document.createElement('div');
        p.className = 'error-msg';
        p.textContent = err.msg;
        formErrors.appendChild(p);
      });

      if(errors.length) {
        const el = document.getElementById(errors[0].field);
        el && el.scrollIntoView({ behavior:'smooth', block:'center' });
      }
    }

    function clearErrors(){
      formErrors.innerHTML = '';
      ['name','phone','address','quantity'].forEach(id=>{
        const el = document.getElementById(id);
        if(el) el.classList.remove('error');
      });
    }

    function showOrderModal(){
      const { total, size, crust, toppings, extras, qty } = calculatePrice();
      const name = form.elements['name'].value.trim() || '—';
      const phone = form.elements['phone'].value.trim() || '—';
      const address = form.elements['address'].value.trim() || '—';

      const lines = [
        `Ism: ${name}`,
        `Tel: ${phone}`,
        `Manzil: ${address}`,
        `Non: ${crust}`,
        `Kattaligi: ${size} cm`,
        `Ustida: ${toppings.length ? toppings.join(', ') : '—'}`,
        `Qo'shimcha: ${extras.length ? extras.join(', ') : '—'}`,
        `Miqdori: ${qty}`,
        `Jami: ${formatCurrency(total)}`
      ];

      alert("Buyurtma (oldindan ko'rish):\n\n" + lines.join("\n"));
    }

    function showConfirmation(order){
      const text = [
        "Buyurtma qabul qilindi!",
        `Ism: ${order.name}`,
        `Tel: ${order.phone}`,
        `Manzil: ${order.address || '—'}`,
        `Pitsa: ${order.crust}, ${order.size} cm, miqdor: ${order.qty}`,
        `Jami: ${formatCurrency(order.total)}`,
        "\nBiz siz bilan tez orada bog'lanamiz."
      ].join("\n");

      alert(text);

      form.reset();
      document.querySelectorAll('.option').forEach(l=>l.classList.remove('selected'));
      document.querySelector('input[name="crust"][value="Yupqa"]').checked = true;
      document.querySelector('input[name="size"][value="25"]').checked = true;
      document.querySelector('input[name="crust"][value="Yupqa"]').closest('.option')?.classList.add('selected');
      document.querySelector('input[name="size"][value="25"]').closest('.option')?.classList.add('selected');
      document.getElementById('quantity').value = 1;
      updateSummary();
    }

    updateSummary();

    document.querySelectorAll('.option').forEach(l=>{
      l.setAttribute('tabindex','0');
      l.addEventListener('keydown', (e)=>{
        if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); l.click(); }
      });
    });