# Web API

Windows 开发版 · SDK v1 · 源码快照 e3db6337。签名由声明生成，运行前请核对[授权与限制](./access)。

由宿主注入 ep。下列每组方法通过 ep.组名.方法名 调用。带问号的参数可省略。异步失败按 EpError 处理，返回 null 的选择操作允许用户放弃。参见[类型与错误](./types)和[Rust 对照](./rust)。

## ep.identity

[使用说明](./access#identity)

`ep.identity.get`


~~~ts
interface IdentityAPI {
  get(): Promise<PluginIdentity>
}
~~~

## ep.permissions

[使用说明](./access#permissions)

`ep.permissions.list` · `ep.permissions.has`


~~~ts
interface PermissionsAPI {
  list(): Promise<readonly PermissionInfo[]>;
  has(capability: string): Promise<boolean>
}
~~~

## ep.ui

[使用说明](./access#ui)

`ep.ui.form` · `ep.ui.input` · `ep.ui.choose`


~~~ts
interface UiAPI {
  form(title: string, fields: FormField[]): Promise<string[] | null>
  input(label: string): Promise<string | null>
  choose(label: string, options: string[]): Promise<string | null>
}
~~~

## ep.workspace

[使用说明](./access#workspace)

`ep.workspace.workflows` · `ep.workspace.workflow` · `ep.workspace.signal` · `ep.workspace.software` · `ep.workspace.projects` · `ep.workspace.plans` · `ep.workspace.sources` · `ep.workspace.runtimes` · `ep.workspace.views` · `ep.workspace.status` · `ep.workspace.logs` · `ep.workspace.environment` · `ep.workspace.view` · `ep.workspace.install` · `ep.workspace.start` · `ep.workspace.stop`


~~~ts
interface WorkspaceAPI {
  workflows(): Promise<Json>
  workflow(id: string): Promise<Json>
  signal(name: string, version: number): Promise<Json>
  software(): Promise<Json>
  projects(): Promise<Json>
  plans(): Promise<Json>
  sources(): Promise<Json>
  runtimes(): Promise<Json>
  views(): Promise<Json>
  status(id: string): Promise<Json>
  logs(id: string, limit: number): Promise<Json>
  environment(scope: 'managed' | 'user' | 'system'): Promise<Json>
  view(id: string, container: 'tab' | 'window'): Promise<Json>
  install(definition: string, version: string): Promise<Json>
  start(id: string): Promise<Json>
  stop(id: string): Promise<Json>
}
~~~

## ep.tasks

[使用说明](./access#tasks)

`ep.tasks.create` · `ep.tasks.createWith` · `ep.tasks.report` · `ep.tasks.onProgress` · `ep.tasks.list` · `ep.tasks.get` · `ep.tasks.cancel` · `ep.tasks.result`


~~~ts
interface TasksAPI {
  create(title: string): Promise<Task>
  createWith(title: string, before: (title: string) => boolean, after: (id: string) => void): Promise<Task>
  report(id: string, sample: Progress, done?: boolean): Promise<void>
  onProgress(id: string, handler: ProgressHandler): Unsubscribe
  list(): Promise<TaskInfo[]>
  get(id: string): Promise<TaskInfo | null>
  cancel(id: string): Promise<boolean>
  result(id: string): Promise<Saved>
}
~~~

## ep.events

[使用说明](./access#events)

`ep.events.onStorageChanged`


~~~ts
interface EventsAPI {
  onStorageChanged(handler: () => void): Unsubscribe
}
~~~

## ep.storage

[使用说明](./access#storage)

`ep.storage.exportSettings` · `ep.storage.importSettings` · `ep.storage.getSecret` · `ep.storage.setSecret` · `ep.storage.removeSecret` · `ep.storage.keys` · `ep.storage.clear` · `ep.storage.get` · `ep.storage.set` · `ep.storage.remove`


~~~ts
interface StorageAPI {
  exportSettings(keys: string[]): Promise<string>
  importSettings(data: string): Promise<void>
  getSecret(key: string): Promise<string | null>
  setSecret(key: string, value: string): Promise<void>
  removeSecret(key: string): Promise<void>
  keys(): Promise<string[]>
  clear(): Promise<void>
  get(key: string): Promise<string | null>
  set(key: string, value: string): Promise<void>
  remove(key: string): Promise<void>
}
~~~

## ep.log

[使用说明](./access#log)

`ep.log.write` · `ep.log.recent` · `ep.log.info` · `ep.log.warn` · `ep.log.error`


~~~ts
interface LogAPI {
  write(level: LogLevel, message: string): Promise<void>
  recent(limit?: number): Promise<LogRecord[]>
  info(message: string): Promise<void>
  warn(message: string): Promise<void>
  error(message: string): Promise<void>
}
~~~

## ep.system

[使用说明](./access#system)

`ep.system.playSound` · `ep.system.launchProgram` · `ep.system.programRunning` · `ep.system.stopProgram` · `ep.system.disks` · `ep.system.confirm` · `ep.system.readClipboard` · `ep.system.writeClipboard` · `ep.system.info` · `ep.system.notify`


~~~ts
interface SystemAPI {
  playSound(): Promise<void>
  launchProgram(): Promise<string | null>
  programRunning(id: string): Promise<boolean>
  stopProgram(id: string): Promise<boolean>
  disks(): Promise<DiskInfo[]>
  confirm(message: string): Promise<boolean>
  readClipboard(): Promise<string | null>
  writeClipboard(text: string): Promise<boolean>
  info(): Promise<SystemInfo>;
  notify(message: string): Promise<void>
}
~~~

## ep.net

[使用说明](./access#net)

`ep.net.exchange` · `ep.net.request` · `ep.net.upload` · `ep.net.getJson` · `ep.net.download`


~~~ts
interface NetAPI {
  exchange(endpoint: string, bytes?: Uint8Array): Promise<Uint8Array>
  request(input: HttpRequest): Promise<HttpResponse>
  upload(input: { url: string; bytes: Uint8Array }): Promise<HttpResponse>
  getJson(input: { url: string }): Promise<Json>
  download(input: { url: string; target: Target }): Promise<Task>
}
~~~

## ep.files

[使用说明](./access#files)

`ep.files.readSelected` · `ep.files.writeSelected` · `ep.files.deleteSelected` · `ep.files.chooseDirectory` · `ep.files.takeDrop` · `ep.files.mkdirPrivate` · `ep.files.rmdirPrivate` · `ep.files.dirsPrivate` · `ep.files.chooseOpen` · `ep.files.listPrivate` · `ep.files.readPrivate` · `ep.files.writePrivate` · `ep.files.removePrivate` · `ep.files.chooseSave`


~~~ts
interface FilesAPI {
  readSelected(): Promise<{ name: string; bytes: Uint8Array } | null>
  writeSelected(name: string, bytes: Uint8Array): Promise<boolean>
  deleteSelected(): Promise<boolean>
  chooseDirectory(): Promise<string[] | null>
  takeDrop(): Promise<{ name: string; bytes: Uint8Array } | null>
  mkdirPrivate(name: string): Promise<void>
  rmdirPrivate(name: string): Promise<void>
  dirsPrivate(): Promise<string[]>
  chooseOpen(): Promise<{ name: string; bytes: Uint8Array } | null>
  listPrivate(): Promise<string[]>
  readPrivate(name: string): Promise<Uint8Array | null>
  writePrivate(name: string, bytes: Uint8Array): Promise<void>
  removePrivate(name: string): Promise<void>
  chooseSave(input: { suggestedName: string }): Promise<Target | null>
}
~~~
