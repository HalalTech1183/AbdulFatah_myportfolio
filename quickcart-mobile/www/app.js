(() => {
  const roleButtons = [...document.querySelectorAll(".role-btn")];
  const employeePanel = document.getElementById("employee-panel");
  const actionsPanel = document.getElementById("actions-panel");
  const customerPanel = document.getElementById("customer-panel");
  const search = document.getElementById("product-search");
  const rows = [...document.querySelectorAll(".product-row")];
  const filters = [...document.querySelectorAll(".filter-chip")];
  const toast = document.getElementById("toast");
  let activeFilter = "all";
  let toastTimer;

  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function setRole(role) {
    roleButtons.forEach(button => {
      const selected = button.dataset.role === role;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    const employee = role === "employee";
    employeePanel.hidden = !employee;
    actionsPanel.hidden = !employee;
    customerPanel.hidden = employee;
  }

  function filterProducts() {
    const term = (search?.value || "").trim().toLowerCase();
    let visible = 0;
    rows.forEach(row => {
      const matchesText = row.dataset.name.toLowerCase().includes(term);
      const matchesFilter = activeFilter === "all"
        || (activeFilter === "low" && row.dataset.stock === "low")
        || (activeFilter === "expiry" && row.dataset.expiry === "yes");
      row.hidden = !(matchesText && matchesFilter);
      if (!row.hidden) visible++;
    });
    document.getElementById("empty-state").hidden = visible !== 0;
  }

  roleButtons.forEach(button => button.addEventListener("click", () => setRole(button.dataset.role)));
  search?.addEventListener("input", filterProducts);
  filters.forEach(button => button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filters.forEach(item => {
      const selected = item === button;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    filterProducts();
  }));

  document.querySelectorAll(".action-card").forEach(button => {
    button.addEventListener("click", () => {
      const labels = {
        restock: "Restock workflow will connect to the backend next.",
        add: "Product creation will connect to the backend next.",
        report: "Live sales reports are not connected in preview mode.",
        expiry: "Expiry audit will use the shared inventory service."
      };
      notify(labels[button.dataset.action]);
    });
  });

  document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item === button));
      const tab = button.dataset.tab;
      const messages = {
        home: "You're on the store overview.",
        inventory: "Inventory preview is shown above.",
        orders: "Order history will be connected next.",
        more: "Account settings will be added next."
      };
      if (tab === "inventory") employeePanel.scrollIntoView({behavior:"smooth",block:"start"});
      else if (tab === "home") window.scrollTo({top:0,behavior:"smooth"});
      else notify(messages[tab]);
    });
  });

  document.getElementById("view-all")?.addEventListener("click", () => notify("Showing all sample inventory items."));
  document.getElementById("browse-preview")?.addEventListener("click", () => notify("Customer catalogue is the next screen to build."));
})();
