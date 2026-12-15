import { mount, Scroll, Text, View } from 'nsh'
import { Window } from './sdk/Window'
import { actions } from './sdk/Controls'
import { connect } from './sdk/bridge'
import { meta } from './meta'

function App() {
  const { data, busy, send } = connect(meta.id)
  const action = actions(busy)
  return <Window title={meta.name}><Scroll class="flex-1"><View class="gap-4 px-6 py-3">
    <Text class="text-3xl font-semibold text-foreground">{meta.name}</Text>
    <Text class="text-muted-foreground">{meta.description}</Text>
    <View class="flex-row gap-3">
      {action('刷新', () => send('status'))}
      {action('查询版本', () => send('query'))}
      {data().candidate ? action('安装 ' + data().candidate, () => send('install')) : null}
    </View>
    <Text class="text-muted-foreground">{busy() ? '正在处理…' : data().error || '就绪'}</Text>
    <Text class="text-lg font-semibold text-foreground">本机版本</Text>
    {data().versions?.length ? null : <Text class="text-muted-foreground">{busy() ? '正在读取…' : '尚未安装版本'}</Text>}
    {(data().versions || []).map(version =>
      <View class="flex-row items-center border rounded-lg px-4 py-3">
        <Text class="flex-1 text-foreground">{version}</Text>
        {version === data().current
          ? <Text class="text-muted-foreground">当前默认版本</Text>
          : action('设为默认', () => send('default', { version }))}
      </View>
    )}
    {meta.tasks.length ? <View class="gap-2">
      <Text class="text-lg font-semibold text-foreground">项目任务</Text>
      <Text class="text-muted-foreground">{meta.tasks.join(' · ')}</Text>
    </View> : null}
  </View></Scroll></Window>
}

mount(App)
