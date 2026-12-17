import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDocFromServer,
  runTransaction,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
const el = (id) => document.getElementById(id);
const status = el("status");
const editor = el("editor");
async function start() {
  const config = await (await fetch("/api/account/catalog-config")).json();
  const app = initializeApp(config),
    auth = getAuth(app),
    db = getFirestore(app);
  for (const product of P) el("product").add(new Option(product.n, product.id));
  for (const [key, [, name]] of Object.entries(C)) {
    const label = document.createElement("label"),
      input = document.createElement("input");
    input.type = "checkbox";
    input.value = key;
    label.append(input, name);
    el("colors").append(label);
  }
  let current, reference, version, pendingPhoto;
  async function load() {
    const product = P.find((p) => p.id === Number(el("product").value));
    const ref = doc(db, "catalogo", String(product.id));
    reference = ref;
    el("fields").disabled = true;
    status.textContent = "Carregando peça…";
    try {
      const snap = await getDocFromServer(ref);
      if (reference !== ref) return;
      current = snap.data() || {
        centavos: Math.round(product.p * 100),
        cores: product.k,
        foto: "",
      };
      version = JSON.stringify([current.centavos, current.cores, current.foto]);
      pendingPhoto = current.foto;
      el("preview").src = pendingPhoto || photos[product.id];
      el("photo").value = "";
      el("price").value = (current.centavos / 100).toFixed(2);
      for (const input of el("colors").querySelectorAll("input"))
        input.checked = current.cores.includes(input.value);
      el("fields").disabled = false;
      status.textContent = "";
    } catch {
      status.textContent =
        "Falha ao carregar a peça. Recarregue para tentar novamente.";
    }
  }
  el("product").onchange = load;
  el("login").onclick = () =>
    signInWithPopup(auth, new GoogleAuthProvider()).catch(
      () => (status.textContent = "Não foi possível entrar. Tente novamente."),
    );
  el("logout").onclick = () => signOut(auth);
  onAuthStateChanged(auth, async (user) => {
    el("login").hidden = !!user;
    el("logout").hidden = !user;
    editor.hidden = true;
    if (user) {
      try {
        await getDocFromServer(doc(db, "acesso", "editor"));
        if (auth.currentUser === user) editor.hidden = false;
      } catch {}
    }
    if (!editor.hidden) load();
    else
      status.textContent = user
        ? "Esta conta não administra o catálogo."
        : "Entre com a conta Google da administração.";
  });
  el("photo").onchange = async () => {
    const file = el("photo").files[0];
    if (!file) return;
    el("fields").disabled = el("product").disabled = true;
    try {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 12 * 1024 * 1024
      )
        throw Error();
      const bitmap = await createImageBitmap(file),
        canvas = document.createElement("canvas");
      const scale = Math.min(1, 1100 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const image = canvas.toDataURL("image/jpeg", 0.8);
      if (image.length > 450000) throw Error();
      pendingPhoto = image;
      el("preview").src = image;
      status.textContent = "Foto pronta para publicar.";
    } catch {
      el("photo").value = "";
      status.textContent = "Escolha uma foto JPG, PNG ou WebP menor.";
    } finally {
      el("fields").disabled = el("product").disabled = false;
    }
  };
  editor.onsubmit = async (e) => {
    e.preventDefault();
    const cores = [...el("colors").querySelectorAll("input:checked")].map(
      (input) => input.value,
    );
    if (!cores.length) {
      status.textContent = "Selecione pelo menos uma cor.";
      return;
    }
    const data = {
      centavos: Math.round(el("price").valueAsNumber * 100),
      cores,
      foto: pendingPhoto,
    };
    el("fields").disabled = el("product").disabled = true;
    try {
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(reference),
          value = snap.data();
        if (
          value &&
          JSON.stringify([value.centavos, value.cores, value.foto]) !== version
        )
          throw Error("conflict");
        tx.update(reference, { ...data, temFoto: !!data.foto });
      });
      version = JSON.stringify([data.centavos, data.cores, data.foto]);
      status.textContent =
        "Alterações publicadas. Abra a vitrine para conferir.";
    } catch (error) {
      status.textContent =
        error.message === "conflict"
          ? "Esta peça mudou em outra janela. Recarregue antes de editar."
          : "Não foi possível publicar. Confira a conexão e sua permissão.";
    } finally {
      el("fields").disabled = el("product").disabled = false;
    }
  };
}
start().catch(
  () =>
    (status.textContent =
      "Falha ao conectar ao Firebase. Recarregue para tentar novamente."),
);

