# 类型与错误

Windows 开发版 · SDK v1 · 源码快照 e3db6337。签名由声明生成，运行前请核对[授权与限制](./access)。

Target 是不透明的一次性引用。targetBrand 为 SDK 内部标记。Task 的 id 仅在所属会话内有效。

## Json

~~~ts
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json }
~~~

## ErrorCode

~~~ts
export type ErrorCode =
  | 'STORAGE_UNAVAILABLE' | 'INVALID_ARGUMENT' | 'INVALID_JSON' | 'PERMISSION_DENIED' | 'TARGET_EXPIRED'
  | 'LIMIT_EXCEEDED' | 'TASK_FAILED' | 'NETWORK_FAILED' | 'WRITE_FAILED' | 'CANCELLED'
~~~

## EpError

~~~ts
export interface EpError {
  readonly code: ErrorCode
  readonly message: string
  /** 仅用于提示手动重试，不自动重放。 */
  readonly retryable: boolean
}
~~~

## Progress

~~~ts
export interface Progress {
  readonly bytes: number
  /** 未知时只显示已收字节，不推算百分比。 */
  readonly total: number | null
}
~~~

## Saved

~~~ts
export interface Saved {
  /** 最终显示名，不是文件路径。 */
  readonly name: string
  readonly bytes: number
}
~~~

## ProgressHandler

~~~ts
export type ProgressHandler = (progress: Progress) => void
~~~

## Unsubscribe

~~~ts
export type Unsubscribe = () => void
~~~

## PluginIdentity

~~~ts
export interface PluginIdentity { id: string; name: string; version: string; runtime: string; sdkMajor: number }
~~~

## PermissionInfo

~~~ts
export interface PermissionInfo { capability: string; granted: boolean; optional: boolean; origins: readonly string[] }
~~~

## ContextInfo

~~~ts
export interface ContextInfo { identity: PluginIdentity; permissions: readonly PermissionInfo[] }
~~~

## TaskInfo

~~~ts
export interface TaskInfo { id: string; status: 'queued' | 'running' | 'stopping' | 'succeeded' | 'failed' | 'cancelled'; progress: Progress }
~~~

## LogRecord

~~~ts
export interface LogRecord { atMs: number; level: LogLevel; message: string }
~~~

## DiskInfo

~~~ts
export interface DiskInfo { readonly totalMb: number; readonly availableMb: number }
~~~

## FormField

~~~ts
export interface FormField { label: string; options?: string[] }
~~~

## Target

~~~ts
export type Target = { readonly [targetBrand]: true }
~~~

## Task

~~~ts
export interface Task {
  readonly id: string
  /** 同步注册；失败同步抛出 EpError。退订不取消任务。 */
  onProgress(handler: ProgressHandler): Unsubscribe
  /** true 表示取消取得优先权，不代表收尾完成。 */
  cancel(): Promise<boolean>
  /** 等待唯一终态；取消以 CANCELLED 拒绝。每次等待都重新鉴权。 */
  result(): Promise<Saved>
}
~~~

## LogLevel

~~~ts
export type LogLevel = 'info' | 'warn' | 'error'
~~~

## SystemInfo

~~~ts
export interface SystemInfo {
  readonly cpuCount: number
  readonly totalMemoryMb: number
  readonly availableMemoryMb: number
}
~~~

## HttpResponse

~~~ts
export interface HttpResponse { status: number; body: Uint8Array }
~~~

## HttpRequest

~~~ts
export interface HttpRequest { verb: string; url: string; body?: Uint8Array }
~~~

## 失败处理

- `STORAGE_UNAVAILABLE`　无法读取插件私有数据，已保留原文件。
- `INVALID_ARGUMENT`　请检查调用参数或宿主适配器。
- `INVALID_JSON`　响应不是有效的 JSON，请检查数据来源。
- `PERMISSION_DENIED`　请检查当前会话的授权。
- `TARGET_EXPIRED`　保存目标已失效，请重新选择保存位置。
- `LIMIT_EXCEEDED`　请检查文件大小及重定向限制。
- `TASK_FAILED`　插件报告任务失败。
- `NETWORK_FAILED`　请检查网络后重试。
- `WRITE_FAILED`　请检查保存位置和剩余空间后重试。
- `CANCELLED`　操作已取消。

仅 NETWORK_FAILED 与 WRITE_FAILED 标为可手动重试。先等待旧任务收尾，再重新选择目标。取消后停止更新界面，撤权后重新建立会话。
