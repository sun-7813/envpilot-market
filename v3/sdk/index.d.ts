/** NSH templates. The compiler reads JSX literals without evaluating user code. */
export interface Panel { label:string, text:string }
type Identity={ id:string, title:string, version:string, summary:string }
export declare function Software(props:Identity & {
  profile:string, tasks?:string, children?:unknown,
  mode?:"host-port"|"listen"|"addr",port?:string,release?:string,url?:string,sha256?:string
}):unknown
export declare function Tab(props:Panel):unknown
export declare function Lookup(props:Identity & {
  directoryTitle?:string, children?:unknown
}):unknown
export declare function Entry(props:{code:string, label:string, hint:string}):unknown

export declare function Worker(props:Identity & { children?:unknown }):unknown
export declare function Task(props:{label:string,action:string}):unknown
export declare function Utility(props:Identity & {
  capability:"download"|"library"|"git"|"storage"|"preview",children?:unknown
}):unknown

export declare function Workbench(props:Identity & { children?:unknown }):unknown
