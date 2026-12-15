import { Text, View } from 'nsh'
export function actions(busy: () => boolean) {
  function action(label: string, run: () => void) {
    return <View role="button" class={busy() ? 'rounded-lg bg-primary px-4 py-2 opacity-40' : 'rounded-lg bg-primary px-4 py-2'}
      onPress={() => { if (!busy()) run() }}><Text class="text-primary-foreground">{label}</Text></View>
  }
  return action
}
