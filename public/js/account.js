(() => {
  const modal = document.querySelector("#account"),
    form = modal.querySelector("form"),
    status = document.querySelector("#accountStatus"),
    mode = document.querySelector("#accountMode"),
    out = document.querySelector("#signOut"),
    providers = document.querySelector("#socialLogin"),
    entry = document.querySelector("#myAccount");
  let registering = false,
    session = {},
    sdk;
  async function api(route, data) {
    const response = await fetch(
      "/api/account/" + route,
      data
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          }
        : {},
    );
    const result = await response.json();
    if (!response.ok)
      throw Error(result.error || "Tente novamente em instantes.");
    return result;
  }
  const adminLink = document.querySelector("#adminLink");
  let checkedUser;
  async function refreshAdminLink() {
    const user = session.cloud && sdk?.client.currentUser;
    if (!user || checkedUser !== user) adminLink.hidden = true;
    if (!user || !modal.open || checkedUser === user) return;
    try {
      const { getFirestore, doc, getDocFromServer } = await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js");
      await getDocFromServer(doc(getFirestore(sdk.client.app), "acesso", "editor"));
      if (sdk.client.currentUser === user) {
        checkedUser = user;
        adminLink.hidden = false;
      }
    } catch (error) {
      if (error.code !== "permission-denied" && sdk.client.currentUser === user)
        status.textContent = "Não foi possível consultar as permissões. Feche e abra a conta para tentar novamente.";
    }
  }
  function render() {
    const signed = !!session.email;
    entry.classList.toggle("signed", signed);
    entry.querySelector("span").textContent = signed ? "Conta" : "Entrar";
    form.hidden = mode.hidden = signed;
    providers.hidden = signed;
    out.hidden = !signed;
    document.querySelector("#accountTitle").textContent = signed
      ? "Minha conta"
      : registering
        ? "Criar conta"
        : "Entrar na Versátil";
    form.password.autocomplete = registering
      ? "new-password"
      : "current-password";
    form.password.minLength = registering ? 10 : 1;
    form.password.placeholder = registering ? "Pelo menos 10 caracteres" : "";
    form.querySelector("button").textContent = registering
      ? "Cadastrar →"
      : "Entrar →";
    mode.textContent = registering ? "Já tenho conta" : "Criar uma conta";
    status.textContent = session.email || "";
    if (!signed) checkedUser = null;
    refreshAdminLink();
  }
  async function work(action) {
    if (modal.dataset.busy) return;
    modal.dataset.busy = "1";
    try {
      await action();
    } catch (e) {
      status.textContent = e.message;
    } finally {
      delete modal.dataset.busy;
    }
  }
  async function firebaseClient() {
    const base = "https://www.gstatic.com/firebasejs/11.10.0/";
    if (!sdk) {
      const [app, auth] = await Promise.all([
        import(base + "firebase-app.js"),
        import(base + "firebase-auth.js"),
      ]);
      sdk = { auth, client: auth.getAuth(app.initializeApp(session.config)) };
    }
    return sdk;
  }
  async function social(provider) {
    const { auth, client } = await firebaseClient();
    await auth.setPersistence(
      client,
      session.cloud ? auth.browserLocalPersistence : auth.inMemoryPersistence,
    );
    const identity =
      provider === "google"
        ? new auth.GoogleAuthProvider()
        : new auth.OAuthProvider("apple.com");
    identity.addScope("email");
    const result = await auth.signInWithPopup(client, identity);
    if (session.cloud) {
      session.email = result.user.email;
      render();
      return;
    }
    try {
      Object.assign(
        session,
        await api("social", { token: await result.user.getIdToken() }),
      );
      render();
    } finally {
      await auth.signOut(client);
    }
  }
  async function load() {
    session = await api("session");
    if (session.cloud && session.config) {
      const { client } = await firebaseClient();
      await client.authStateReady();
      session.email = client.currentUser?.email;
    }
    providers.replaceChildren();
    for (const provider of session.providers || []) {
      if (!["google", "apple"].includes(provider)) continue;
      const btn = document.createElement("button");
      btn.textContent =
        "Continuar com " + (provider === "google" ? "Google" : "Apple");
      btn.onclick = () => work(() => social(provider));
      providers.append(btn);
    }
    render();
  }
  entry.onclick = () => {
    modal.showModal();
    if (location.protocol === "file:") {
      form.hidden = mode.hidden = out.hidden = true;
      status.textContent =
        "Acesse a loja pelo servidor para entrar na sua conta.";
    } else work(load);
  };
  modal.querySelector(".close").onclick = () => modal.close();
  mode.onclick = () => {
    registering = !registering;
    form.password.value = "";
    render();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    work(async () => {
      const data = Object.fromEntries(new FormData(form));
      if (session.cloud) {
        if (!session.config) throw Error("O acesso à conta está em ativação.");
        const { auth, client } = await firebaseClient();
        await auth.setPersistence(client, auth.browserLocalPersistence);
        const sign = registering
          ? auth.createUserWithEmailAndPassword
          : auth.signInWithEmailAndPassword;
        const result = await sign(client, data.email, data.password);
        session.email = result.user.email;
        form.reset();
        render();
        return;
      }
      Object.assign(
        session,
        await api(registering ? "register" : "login", data),
      );
      form.reset();
      render();
    });
  };
  out.onclick = () =>
    work(async () => {
      if (session.cloud) {
        const { auth, client } = await firebaseClient();
        await auth.signOut(client);
      } else await api("logout", {});
      session.email = null;
      registering = false;
      render();
    });
  if (location.protocol !== "file:") load().catch(() => {});
})();
