import { ApiError, loadGatewayInfo, login, logout } from "./api";
import { getConfig } from "./config";
import type { GatewayInfo, GatewayPredicate, GatewayRoute, GatewayService } from "./types";
import "./style.css";

const app = document.querySelector<HTMLElement>("#app");

if (!app) {
  throw new Error("Application root is missing.");
}

const appRoot: HTMLElement = app;

const config = getConfig();

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(label: string, className: string, handler: () => void | Promise<void>): HTMLButtonElement {
  const node = element("button", className, label);
  node.type = "button";
  node.addEventListener("click", () => void handler());
  return node;
}

function pageShell(): { content: HTMLElement; refresh: HTMLButtonElement } {
  const shell = element("div", "shell");
  const header = element("header", "topbar");
  const brand = element("div", "brand");
  brand.append(element("span", "brand__mark", "//"), element("h1", undefined, "Gateway Service Map"));

  const actions = element("div", "actions");
  const refresh = button("Refresh", "button button--secondary", refreshMap);
  actions.append(refresh);

  if (config.logoutUrl) {
    actions.append(
      button("Logout", "button button--secondary", async () => {
        try {
          await logout(config);
          renderLogin();
        } catch (error) {
          renderError(error);
        }
      }),
    );
  }

  header.append(brand, actions);
  const content = element("section", "content");
  shell.append(header, content);
  appRoot.replaceChildren(shell);
  return { content, refresh };
}

function renderLoading(): void {
  const { content } = pageShell();
  content.append(element("p", "state", "Memuat service dan route dari gateway…"));
}

function renderError(error: unknown): void {
  const { content } = pageShell();
  const message = error instanceof Error ? error.message : "Terjadi kesalahan yang tidak diketahui.";
  const panel = element("section", "state state--error");
  panel.append(element("h2", undefined, "Tidak dapat menampilkan gateway map"), element("p", undefined, message));

  if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
    panel.append(
      element("p", "state__hint", "Sesi Anda tidak tersedia atau sudah berakhir."),
      button("Masuk", "button", renderLogin),
    );
  } else {
    panel.append(button("Coba lagi", "button", refreshMap));
  }

  content.append(panel);
}

function renderLogin(): void {
  const shell = element("main", "login-shell");
  const panel = element("section", "login-panel");
  panel.append(
    element("span", "brand__mark", "//"),
    element("p", "eyebrow", "EDGE SERVICE"),
    element("h1", "login-title", "Gateway Service Map"),
    element("p", "login-description", "Masuk untuk melihat service dan route yang tersedia."),
  );

  const form = element("form", "login-form");
  const username = element("input", "login-input") as HTMLInputElement;
  username.name = "username";
  username.type = "text";
  username.autocomplete = "username";
  username.required = true;

  const password = element("input", "login-input") as HTMLInputElement;
  password.name = "password";
  password.type = "password";
  password.autocomplete = "current-password";
  password.required = true;

  const usernameLabel = element("label", "login-label", "Username");
  usernameLabel.htmlFor = "username";
  username.id = "username";
  const passwordLabel = element("label", "login-label", "Password");
  passwordLabel.htmlFor = "password";
  password.id = "password";

  const message = element("p", "login-message");
  const submit = element("button", "button login-submit", "Masuk") as HTMLButtonElement;
  submit.type = "submit";
  form.append(usernameLabel, username, passwordLabel, password, message, submit);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";
    submit.disabled = true;
    submit.textContent = "Memeriksa…";

    try {
      await login(config, username.value, password.value);
      password.value = "";
      await refreshMap();
    } catch (error) {
      const loginError = error instanceof Error ? error.message : "Login gagal. Coba lagi.";
      message.textContent = loginError;
      password.select();
    } finally {
      submit.disabled = false;
      submit.textContent = "Masuk";
    }
  });

  panel.append(form);
  shell.append(panel);
  appRoot.replaceChildren(shell);
  username.focus();
}

function baseUrlWithPath(baseUrl: string, path: string): string {
  return `${baseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

async function copy(text: string, action: HTMLButtonElement): Promise<void> {
  await navigator.clipboard.writeText(text);
  const initialLabel = action.textContent;
  action.textContent = "Copied";
  window.setTimeout(() => {
    action.textContent = initialLabel;
  }, 1200);
}

function predicateRow(predicate: GatewayPredicate, baseUrl: string): HTMLElement {
  const row = element("li", "predicate");
  const info = element("div", "predicate__info");
  info.append(element("span", "badge", predicate.type), element("code", "path", predicate.value));
  row.append(info);

  if (predicate.type.toLowerCase() === "path" && baseUrl) {
    const url = baseUrlWithPath(baseUrl, predicate.value);
    const action = button("Copy URL", "button button--copy", async () => {
      try {
        await copy(url, action);
      } catch {
        action.textContent = "Copy gagal";
      }
    });
    action.title = url;
    row.append(action);
  }

  return row;
}

function routeCard(route: GatewayRoute, baseUrl: string): HTMLElement {
  const card = element("article", "route");
  card.append(element("h3", "route__id", route.id));
  const predicates = element("ul", "predicates");
  route.predicates.forEach((predicate) => predicates.append(predicateRow(predicate, baseUrl)));
  card.append(predicates);
  return card;
}

function serviceCard(service: GatewayService, baseUrl: string): HTMLElement {
  const card = element("section", "service");
  const heading = element("div", "service__heading");
  const title = element("div");
  title.append(element("h2", undefined, service.name), element("code", "service__uri", service.uri));
  heading.append(title, element("span", "route-count", `${service.routes.length} route`));
  card.append(heading);

  const routes = element("div", "routes");
  service.routes.forEach((route) => routes.append(routeCard(route, baseUrl)));
  card.append(routes);
  return card;
}

function renderGatewayMap(gateway: GatewayInfo): void {
  const { content } = pageShell();
  const overview = element("section", "overview");
  const label = element("div");
  label.append(element("p", "eyebrow", "GATEWAY"), element("h2", undefined, gateway.name));
  const status = element("span", `status status--${gateway.status.toLowerCase()}`, gateway.status);
  overview.append(label, status);
  content.append(overview);

  if (gateway.services.length === 0) {
    content.append(element("p", "state", "Gateway tidak memiliki route yang dapat ditampilkan."));
    return;
  }

  const grid = element("div", "service-grid");
  gateway.services.forEach((service) => grid.append(serviceCard(service, gateway.baseUrl)));
  content.append(grid);
}

async function refreshMap(): Promise<void> {
  renderLoading();
  try {
    renderGatewayMap(await loadGatewayInfo(config));
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      renderLogin();
      return;
    }
    renderError(error);
  }
}

void refreshMap();
