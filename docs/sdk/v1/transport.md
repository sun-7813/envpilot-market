# 宿主适配器

Windows 开发版 · SDK v1 · 源码快照 e3db6337。签名由声明生成，运行前请核对[授权与限制](./access)。

每个端口绑定一个会话。集成方调用 createEp(transport) 或 createWebEp(port)，后者返回 { ep, close }。仅把 ep 交给视图。关闭时退订并调用 close，宿主还需回收会话。适配器按实际安装、对象、前后台与授权逐次检查，未实现的能力应拒绝。以下为本地接口签名，不能作为原生子进程命令发送。

## Web 端口


~~~ts
export type BridgeEvent =
  | ({ readonly type: 'progress'; readonly id: string } & Progress)
  | { readonly type: 'storageChanged' }
export interface BridgePort {
  /** 建立会话时宿主是否已成功订阅存储变更。任务进度由宿主自动注册。 */
  readonly storageEvents: boolean
  request(input: object): Promise<unknown>
  listen(handler: (event: BridgeEvent) => void): Unsubscribe
}
type Listener = (event: BridgeEvent) => void
type Method = Exclude<keyof Transport, 'onProgress' | 'onStorageChanged'>
export interface Transport {
  playSound(): Promise<void>
  form(title: string, fields: FormField[]): Promise<string[] | null>
  workspace(area: string, key: string, option: string): Promise<Json>
  readSelected(): Promise<{ name: string; bytes: number[] } | null>
  writeSelected(name: string, bytes: number[]): Promise<boolean>
  deleteSelected(): Promise<boolean>
  chooseDirectory(): Promise<string[] | null>
  takeDrop(): Promise<{ name: string; bytes: number[] } | null>
  launchProgram(): Promise<string | null>
  programRunning(id: string): Promise<boolean>
  stopProgram(id: string): Promise<boolean>
  exchange(endpoint: string, bytes: number[]): Promise<number[]>
  exportSettings(keys: string[]): Promise<string>
  importSettings(data: string): Promise<void>
  getSecret(key: string): Promise<string | null>
  setSecret(key: string, value: string): Promise<void>
  removeSecret(key: string): Promise<void>
  disks(): Promise<DiskInfo[]>
  confirm(message: string): Promise<boolean>
  readClipboard(): Promise<string | null>
  writeClipboard(text: string): Promise<boolean>

  contextInfo(): Promise<ContextInfo>
  storageKeys(): Promise<string[]>
  storageClear(): Promise<void>
  fileMkdir(name: string): Promise<void>
  fileRmdir(name: string): Promise<void>
  fileDirs(): Promise<string[]>
  chooseOpen(): Promise<{ name: string; bytes: number[] } | null>
  notify(message: string): Promise<void>
  httpRequest(verb: string, url: string, body: number[]): Promise<{ status: number; body: number[] }>
  fileList(): Promise<string[]>
  fileRead(name: string): Promise<number[] | null>
  fileWrite(name: string, bytes: number[]): Promise<void>
  fileRemove(name: string): Promise<void>
  logRecent(limit: number): Promise<LogRecord[]>
  taskCreate(title: string): Promise<string>
  taskReport(id: string, sample: Progress, done: boolean | null): Promise<void>
  taskList(): Promise<TaskInfo[]>
  storageGet(key: string): Promise<string | null>
  storageSet(key: string, value: string): Promise<void>
  storageRemove(key: string): Promise<void>
  onStorageChanged(handler: () => void): Unsubscribe
  logWrite(level: LogLevel, message: string): Promise<void>
  systemInfo(): Promise<SystemInfo>
  getJson(url: string): Promise<Json>
  chooseSave(suggestedName: string): Promise<string | null>
  /** 只回收本会话未使用的选择；幂等，不影响已受理任务。 */
  releaseTarget(token: string): void | Promise<void>
  download(url: string, target: string): Promise<string>
  onProgress(id: string, handler: ProgressHandler): Unsubscribe
  cancel(id: string): Promise<boolean>
  result(id: string): Promise<Saved>
}
~~~

## Rust Transport

Ep::new 接收实现 Transport 的对象。下列清单省略默认方法体，部分扩展默认拒绝。


~~~rust
pub type Reply<'a, T> = Pin<Box<dyn Future<Output = EpResult<T>> + Send + 'a>>;
pub type ProgressHandler = Box<dyn FnMut(Progress) + Send + 'static>;
pub type Unsubscribe = Box<dyn FnOnce() + Send + 'static>;

pub trait Transport: Send + Sync {
    fn workspace<'a>(&'a self, _area: &'a str, _key: &'a str, _option: &'a str) -> Reply<'a,Json>;
    fn log_recent(&self, _limit: usize) -> Reply<'_, Vec<crate::LogRecord>>;
    fn identity_get(&self) -> Reply<'_, crate::PluginIdentity>;
    fn permissions_list(&self) -> Reply<'_, Vec<crate::PermissionInfo>>;
    fn task_create<'a>(&'a self, _title: &'a str) -> Reply<'a, String>;
    fn task_report<'a>(&'a self, _id: &'a str, _sample: Progress, _done: Option<bool>) -> Reply<'a, ()>;
    fn tasks_list(&self) -> Reply<'_, Vec<crate::TaskInfo>>;
    fn storage_keys(&self) -> Reply<'_, Vec<String>>;
    fn storage_clear(&self) -> Reply<'_, ()>;
    fn read_selected<'a>(&'a self) -> Reply<'a, Option<(String, Vec<u8>)>>;
    fn write_selected<'a>(&'a self, _name: &'a str, _bytes: &'a [u8]) -> Reply<'a, bool>;
    fn delete_selected<'a>(&'a self) -> Reply<'a, bool>;
    fn choose_directory<'a>(&'a self) -> Reply<'a, Option<Vec<String>>>;
    fn take_drop<'a>(&'a self) -> Reply<'a, Option<(String, Vec<u8>)>>;
    fn launch_program<'a>(&'a self) -> Reply<'a, Option<String>>;
    fn program_running<'a>(&'a self, _id: &'a str) -> Reply<'a, bool>;
    fn stop_program<'a>(&'a self, _id: &'a str) -> Reply<'a, bool>;
    fn exchange<'a>(&'a self, _endpoint: &'a str, _bytes: &'a [u8]) -> Reply<'a, Vec<u8>>;
    fn http_request<'a>(&'a self, _verb: &'a str, _url: &'a str, _body: &'a [u8]) -> Reply<'a, (u16, Vec<u8>)>;
    fn mkdir_private<'a>(&'a self, _name: &'a str) -> Reply<'a, ()>;
    fn rmdir_private<'a>(&'a self, _name: &'a str) -> Reply<'a, ()>;
    fn dirs_private(&self) -> Reply<'_, Vec<String>>;
    fn choose_open(&self) -> Reply<'_, Option<(String, Vec<u8>)>>;
    fn export_settings<'a>(&'a self, _keys: &'a [String]) -> Reply<'a, String>;
    fn import_settings<'a>(&'a self, _data: &'a str) -> Reply<'a, ()>;
    fn get_secret<'a>(&'a self, _key: &'a str) -> Reply<'a, Option<String>>;
    fn set_secret<'a>(&'a self, _key: &'a str, _value: &'a str) -> Reply<'a, ()>;
    fn remove_secret<'a>(&'a self, _key: &'a str) -> Reply<'a, ()>;
    fn disks<'a>(&'a self) -> Reply<'a, Vec<crate::DiskInfo>>;
    fn confirm<'a>(&'a self, _message: &'a str) -> Reply<'a, bool>;
    fn read_clipboard<'a>(&'a self) -> Reply<'a, Option<String>>;
    fn write_clipboard<'a>(&'a self, _text: &'a str) -> Reply<'a, bool>;
    fn play_sound(&self) -> Reply<'_, ()>;
    fn notify<'a>(&'a self, _message: &'a str) -> Reply<'a, ()>;
    fn list_private(&self) -> Reply<'_, Vec<String>>;
    fn read_private<'a>(&'a self, _name: &'a str) -> Reply<'a, Option<Vec<u8>>>;
    fn write_private<'a>(&'a self, _name: &'a str, _bytes: &'a [u8]) -> Reply<'a, ()>;
    fn remove_private<'a>(&'a self, _name: &'a str) -> Reply<'a, ()>;
    fn storage_get<'a>(&'a self, key: &'a str) -> Reply<'a, Option<String>>;
    fn storage_set<'a>(&'a self, key: &'a str, value: &'a str) -> Reply<'a, ()>;
    fn storage_remove<'a>(&'a self, key: &'a str) -> Reply<'a, ()>;
    fn on_storage_changed(&self, handler: Box<dyn FnMut() + Send>) -> EpResult<Unsubscribe>;
    fn log_write<'a>(&'a self, level: crate::LogLevel, message: &'a str) -> Reply<'a, ()>;
    fn system_info(&self) -> Reply<'_, crate::SystemInfo>;
    fn get_json<'a>(&'a self, url: &'a str) -> Reply<'a, Json>;
    fn choose_save<'a>(&'a self, suggested_name: &'a str) -> Reply<'a, Option<String>>;
    fn release_target(&self, target: &str);
    fn download<'a>(&'a self, url: &'a str, target: String) -> Reply<'a, String>;
    fn on_progress(&self, id: &str, handler: ProgressHandler) -> EpResult<Unsubscribe>;
    fn cancel<'a>(&'a self, id: &'a str) -> Reply<'a, bool>;
    fn result<'a>(&'a self, id: &'a str) -> Reply<'a, Saved>;
}
~~~
