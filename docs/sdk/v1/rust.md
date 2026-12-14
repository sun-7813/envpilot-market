# Rust API

Windows 开发版 · SDK v1 · 源码快照 e3db6337。签名由声明生成，运行前请核对[授权与限制](./access)。

使用本地路径依赖 envpilot-sdk。集成方创建 Ep，业务函数接收 &Ep。Reply 是可等待的 Future，结果为 EpResult，即 Result<T, EpError>。Option 的 None 对应 Web 的 null。同步订阅需要持有 Subscription，离开作用域时自动退订。Rust 没有 Web 的 ui 表单组。

[原生接入教程](../../tutorials/native) · [适配器契约](./transport)

## Ep

~~~rust
pub fn new(transport: impl Transport + 'static) -> Self
~~~

## Files

~~~rust
pub async fn choose_save(&self, suggested_name: &str) -> EpResult<Option<Target>>
pub fn read_selected<'a>(&'a self) -> Reply<'a, Option<(String, Vec<u8>)>>
pub fn write_selected<'a>(&'a self, name: &'a str, bytes: &'a [u8]) -> Reply<'a, bool>
pub fn delete_selected<'a>(&'a self) -> Reply<'a, bool>
pub fn choose_directory<'a>(&'a self) -> Reply<'a, Option<Vec<String>>>
pub fn take_drop<'a>(&'a self) -> Reply<'a, Option<(String, Vec<u8>)>>
pub fn mkdir_private<'a>(&'a self, name: &'a str) -> Reply<'a, ()>
pub fn rmdir_private<'a>(&'a self, name: &'a str) -> Reply<'a, ()>
pub fn dirs_private(&self) -> Reply<'_, Vec<String>>
pub async fn choose_open(&self) -> EpResult<Option<(String, Vec<u8>)>>
pub fn list_private(&self) -> Reply<'_, Vec<String>>
pub fn read_private<'a>(&'a self, name: &'a str) -> Reply<'a, Option<Vec<u8>>>
pub fn write_private<'a>(&'a self, name: &'a str, bytes: &'a [u8]) -> Reply<'a, ()>
pub fn remove_private<'a>(&'a self, name: &'a str) -> Reply<'a, ()>
~~~

## Net

~~~rust
pub async fn exchange(&self, endpoint: &str, bytes: &[u8]) -> EpResult<Vec<u8>>
pub async fn request(&self, verb: &str, url: &str, body: &[u8]) -> EpResult<(u16, Vec<u8>)>
pub async fn upload(&self, url: &str, bytes: &[u8]) -> EpResult<(u16, Vec<u8>)>
pub async fn get_json(&self, url: &str) -> EpResult<Json>
pub async fn download(&self, url: &str, target: Target) -> EpResult<Task>
~~~

## Identity

~~~rust
pub fn get(&self) -> Reply<'_, PluginIdentity>
~~~

## Permissions

~~~rust
pub fn list(&self) -> Reply<'_, Vec<PermissionInfo>>
pub async fn has(&self, capability: &str) -> EpResult<bool>
~~~

## Tasks

~~~rust
pub async fn create_with( &self, title: &str, before: impl FnOnce(&str) -> bool, after: impl FnOnce(&str), ) -> EpResult<crate::Task>
pub async fn create(&self, title: &str) -> EpResult<crate::Task>
pub fn report<'a>( &'a self, id: &'a str, sample: crate::Progress, done: Option<bool>, ) -> Reply<'a, ()>
pub fn on_progress( &self, id: &str, handler: impl FnMut(crate::Progress) + Send + 'static, ) -> EpResult<Subscription>
pub fn list(&self) -> Reply<'_, Vec<TaskInfo>>
pub async fn get(&self, id: &str) -> EpResult<Option<TaskInfo>>
pub fn cancel<'a>(&'a self, id: &'a str) -> Reply<'a, bool>
pub fn result<'a>(&'a self, id: &'a str) -> Reply<'a, crate::Saved>
~~~

## Storage

~~~rust
pub fn export_settings<'a>(&'a self, keys: &'a [String]) -> Reply<'a, String>
pub fn import_settings<'a>(&'a self, data: &'a str) -> Reply<'a, ()>
pub fn get_secret<'a>(&'a self, key: &'a str) -> Reply<'a, Option<String>>
pub fn set_secret<'a>(&'a self, key: &'a str, value: &'a str) -> Reply<'a, ()>
pub fn remove_secret<'a>(&'a self, key: &'a str) -> Reply<'a, ()>
pub fn keys(&self) -> Reply<'_, Vec<String>>
pub fn clear(&self) -> Reply<'_, ()>
pub fn get<'a>(&'a self, key: &'a str) -> Reply<'a, Option<String>>
pub fn set<'a>(&'a self, key: &'a str, value: &'a str) -> Reply<'a, ()>
pub fn remove<'a>(&'a self, key: &'a str) -> Reply<'a, ()>
~~~

## Events

~~~rust
pub fn on_storage_changed( &self, mut handler: impl FnMut() + Send + 'static, ) -> EpResult<Subscription>
~~~

## Log

~~~rust
pub fn recent(&self, limit: usize) -> Reply<'_, Vec<LogRecord>>
pub fn info<'a>(&'a self, message: &'a str) -> Reply<'a, ()>
pub fn warn<'a>(&'a self, message: &'a str) -> Reply<'a, ()>
pub fn error<'a>(&'a self, message: &'a str) -> Reply<'a, ()>
pub fn write<'a>(&'a self, level: LogLevel, message: &'a str) -> Reply<'a, ()>
~~~

## System

~~~rust
pub fn play_sound(&self) -> Reply<'_, ()>
pub fn launch_program<'a>(&'a self) -> Reply<'a, Option<String>>
pub fn program_running<'a>(&'a self, id: &'a str) -> Reply<'a, bool>
pub fn stop_program<'a>(&'a self, id: &'a str) -> Reply<'a, bool>
pub fn disks<'a>(&'a self) -> Reply<'a, Vec<crate::DiskInfo>>
pub fn confirm<'a>(&'a self, message: &'a str) -> Reply<'a, bool>
pub fn read_clipboard<'a>(&'a self) -> Reply<'a, Option<String>>
pub fn write_clipboard<'a>(&'a self, text: &'a str) -> Reply<'a, bool>
pub fn notify<'a>(&'a self, message: &'a str) -> Reply<'a, ()>
pub fn info(&self) -> Reply<'_, SystemInfo>
~~~

## Workspace

~~~rust
pub async fn workflows(&self) -> EpResult<crate::Json>
pub async fn workflow(&self, id: &str) -> EpResult<crate::Json>
pub async fn signal(&self, name: &str, version: u32) -> EpResult<crate::Json>
pub async fn software(&self) -> EpResult<crate::Json>
pub async fn projects(&self) -> EpResult<crate::Json>
pub async fn plans(&self) -> EpResult<crate::Json>
pub async fn sources(&self) -> EpResult<crate::Json>
pub async fn runtimes(&self) -> EpResult<crate::Json>
pub async fn views(&self) -> EpResult<crate::Json>
pub async fn status(&self, id: &str) -> EpResult<crate::Json>
pub async fn logs(&self, id: &str, limit: usize) -> EpResult<crate::Json>
pub async fn environment(&self, scope: &str) -> EpResult<crate::Json>
pub async fn view(&self, id: &str, container: &str) -> EpResult<crate::Json>
pub async fn install(&self, definition: &str, version: &str) -> EpResult<crate::Json>
pub async fn start(&self, id: &str) -> EpResult<crate::Json>
pub async fn stop(&self, id: &str) -> EpResult<crate::Json>
~~~

## Task

~~~rust
pub fn id(&self) -> &str
pub fn on_progress( &self, mut handler: impl FnMut(Progress) + Send + 'static, ) -> EpResult<Subscription>
pub async fn cancel(&self) -> EpResult<bool>
pub async fn result(&self) -> EpResult<Saved>
~~~

## ErrorCode

~~~rust
pub const fn as_str(self) -> &'static str
~~~

## EpError

~~~rust
pub fn new(code: ErrorCode, message: impl Into<String>) -> Self
~~~

## 数据类型


~~~rust
pub struct Ep {
    pub identity: Identity,
    pub permissions: Permissions,
    pub tasks: Tasks,
    pub workspace: Workspace,
    pub storage: Storage,
    pub events: Events,
    pub log: Log,
    pub system: System,
    pub net: Net,
    pub files: Files,
}

pub enum LogLevel {
    Info,
    Warn,
    Error,
}

pub struct DiskInfo {
    pub total_mb: u64,
    pub available_mb: u64,
}

pub struct SystemInfo {
    pub cpu_count: usize,
    pub total_memory_mb: u64,
    pub available_memory_mb: u64,
}

pub struct PluginIdentity {
    pub id: String,
    pub name: String,
    pub version: String,
    pub runtime: String,
    pub sdk_major: u32,
}

pub struct PermissionInfo {
    pub capability: String,
    pub granted: bool,
    pub optional: bool,
    pub origins: Vec<String>,
}

pub enum TaskStatus {
    Queued,
    Running,
    Stopping,
    Succeeded,
    Failed,
    Cancelled,
}

pub struct TaskInfo {
    pub id: String,
    pub status: TaskStatus,
    pub progress: crate::Progress,
}

pub struct LogRecord {
    pub at_ms: u64,
    pub level: LogLevel,
    pub message: String,
}

pub enum Json {
    Null,
    Bool(bool),
    Number(f64),
    String(String),
    Array(Vec<Json>),
    Object(BTreeMap<String, Json>),
}

pub struct Progress {
    pub bytes: u64,
    /// None 表示总量未知，不应显示百分比。
    pub total: Option<u64>,
}

pub struct Saved {
    pub name: String,
    pub bytes: u64,
}

pub enum ErrorCode {
    InvalidArgument,
    InvalidJson,
    StorageUnavailable,
    PermissionDenied,
    TargetExpired,
    LimitExceeded,
    TaskFailed,
    NetworkFailed,
    WriteFailed,
    Cancelled,
}

pub struct EpError {
    pub code: ErrorCode,
    pub message: String,
    /// 仅用于提示手动重试，SDK 不重放请求。
    pub retryable: bool,
}
~~~
