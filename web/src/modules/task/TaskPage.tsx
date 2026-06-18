// TodoList MVP 单页占位骨架
// 真实交互（输入、筛选、编辑、删除弹窗、API 对接）由前端开发按
// designs/todolist-mvp/TodoList MVP UI Spec.html 与 docs/api-spec.md 实现。
export default function TaskPage() {
  return (
    <div className="min-h-screen bg-[#f6f7f9] text-[#1c1f24] flex justify-center px-4 py-8">
      <div className="w-full max-w-[680px] bg-white border border-[#e4e7ec] rounded-lg shadow-[0_18px_50px_rgba(16,24,40,0.08)] overflow-hidden">
        {/* 顶部输入区 */}
        <header className="px-8 pt-7 pb-5 border-b border-[#e4e7ec]">
          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-[28px] font-[760] leading-tight">我的待办</h1>
              <p className="text-sm text-[#667085] mt-1">TodoList MVP · 极简单页</p>
            </div>
            <div className="text-sm text-[#667085]">
              <strong className="text-lg text-[#1c1f24]">0</strong> 项待处理
            </div>
          </div>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-[1fr_120px_148px_auto] gap-2.5">
            <input
              disabled
              placeholder="输入任务，回车快速添加"
              className="h-11 px-3 rounded-md border border-[#d0d5dd] bg-white"
            />
            <select disabled className="h-11 px-2 rounded-md border border-[#d0d5dd] bg-white">
              <option>中优先级</option>
            </select>
            <input disabled type="date" className="h-11 px-3 rounded-md border border-[#d0d5dd] bg-white" />
            <button disabled className="h-11 px-4 rounded-md bg-[#2f6fed] text-white font-semibold">
              添加
            </button>
          </div>
        </header>

        {/* 筛选 Tab */}
        <nav className="flex gap-1 px-8 border-b border-[#e4e7ec] bg-[#fbfcfd]">
          {['全部', '今日', '待办', '已完成'].map((t, i) => (
            <button
              key={t}
              className={`h-12 px-3.5 text-sm font-semibold ${i === 0 ? 'text-[#2f6fed]' : 'text-[#667085]'}`}
            >
              {t} <span className="ml-1 text-xs">0</span>
            </button>
          ))}
        </nav>

        {/* 空列表引导 */}
        <section className="px-8 py-7">
          <div className="min-h-[360px] grid place-items-center rounded-lg border border-dashed border-[#d0d5dd] bg-[#fbfcfd] text-center text-[#667085] p-8">
            <div className="grid gap-3 justify-items-center max-w-[320px]">
              <div className="w-12 h-12 rounded-full bg-[#eaf1ff] text-[#2f6fed] grid place-items-center">
                ✓
              </div>
              <strong className="text-base text-[#1c1f24]">还没有任务，添加第一个吧</strong>
              <p className="text-sm">在顶部输入任务标题，回车即可创建。</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
