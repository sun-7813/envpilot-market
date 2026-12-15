
function handle(action,input){
  if(action==="runtime.resolve@1")return {id:"miniconda",version:input?.version??null};
  throw Error("unsupported action");
}
