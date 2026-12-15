import { Text, View, type JSX } from 'nsh'
export function Window(props: { title: string; children?: JSX.Element }) {
  return <View class="flex-1 bg-background">
    <View desktop={{ windowDrag: true }} class="h-10 flex-row items-center pl-4">
      <Text class="flex-1 text-sm text-muted-foreground">EnvPilot · {props.title}</Text>
      <View desktop={{ windowControl: 'minimize' }} class="w-12 h-10 items-center justify-center"><Text>─</Text></View>
      <View desktop={{ windowControl: 'maximize' }} class="w-12 h-10 items-center justify-center"><Text>□</Text></View>
      <View desktop={{ windowControl: 'close' }} class="w-12 h-10 items-center justify-center"><Text>×</Text></View>
    </View>
    {props.children}
    <View desktop={{ windowResize: 'top' }} class="absolute top-0 left-0 right-0 h-1" />
    <View desktop={{ windowResize: 'bottom' }} class="absolute bottom-0 left-0 right-0 h-1" />
    <View desktop={{ windowResize: 'left' }} class="absolute left-0 top-0 bottom-0 w-1" />
    <View desktop={{ windowResize: 'right' }} class="absolute right-0 top-0 bottom-0 w-1" />
    <View desktop={{ windowResize: 'topLeft' }} class="absolute top-0 left-0 w-2 h-2" />
    <View desktop={{ windowResize: 'topRight' }} class="absolute top-0 right-0 w-2 h-2" />
    <View desktop={{ windowResize: 'bottomLeft' }} class="absolute bottom-0 left-0 w-2 h-2" />
    <View desktop={{ windowResize: 'bottomRight' }} class="absolute bottom-0 right-0 w-2 h-2" />
  </View>
}
