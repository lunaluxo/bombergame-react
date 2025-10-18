document.addEventListener('DOMContentLoaded', () => {
  const rows = document.querySelector('.rankings-rows');
  let period = 'today', cat = 'xp';

  const load = async () => {
    rows.innerHTML = '<div class="loading">Загрузка...</div>';
    try {
      const res = await fetch(`/api/rankings?period=${period}&category=${cat}`);
      const data = await res.json();
      rows.innerHTML = data.map((p, i) => `
        <div class="rankings-row">
          <div class="rankings-item rankings-place">${i + 1}</div>
          <div class="rankings-item">${p.name}</div>
          <div class="rankings-item">${p.value}</div>
        </div>
      `).join('');
    } catch {
      rows.innerHTML = '<div class="error">Ошибка</div>';
    }
  };
  /*const testData = [
    { name: 'тест', value: 12345 },
    { name: 'тест', value: 9876 },
    { name: 'тест', value: 5432 },
    { name: 'тест', value: 3210 },
    { name: 'тест', value: 1111 },
    { name: 'тест', value: 5432 },
    { name: 'тест', value: 3210 },
    { name: 'тест', value: 1111 },
    { name: 'тест', value: 3210 },
    { name: 'тест', value: 1111 },
    { name: 'тест', value: 3210 },
    { name: 'тест', value: 1111 },
    { name: 'тест', value: 3210 },
    { name: 'тест', value: 1111 },
    { name: 'тест', value: 3210 },
    { name: 'тест', value: 1111 },
    { name: 'тест', value: 1111 },
    { name: 'тест', value: 3210 },
    { name: 'тест', value: 1111 },
    { name: 'тест', value: 1111 },
    { name: 'тест', value: 3210 },
    { name: 'тест', value: 1111 },
    { name: 'тест', value: 1111 },
    { name: 'тест', value: 3210 },
    { name: 'тест', value: 1111 }
  ];
  */
  document.querySelectorAll('.time-group .group-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelector('.time-group .active').classList.remove('active');
      btn.classList.add('active');
      period = btn.dataset.period;
      load();
    });
  });

  document.querySelectorAll('.cat-group .group-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelector('.cat-group .active').classList.remove('active');
      btn.classList.add('active');
      cat = btn.dataset.cat;
      load();
    });
  });

  load();
});