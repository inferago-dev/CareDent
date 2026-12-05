import { Search, RefreshCw, AlertCircle } from 'lucide-react';
import { LoadingBlock, ErrorBlock } from '../../components/ui';
import { Panel, Btn } from '../../components/admin/AdminBits';

/* The chrome every admin list screen is built from. */

function ListShell({ title, subtitle, search, setSearch, action, loading, error, reload, children }) {
  return (
    <Panel
      title={title}
      subtitle={subtitle}
      action={
        <div className="flex flex-wrap items-center gap-2">
          {setSearch && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search…"
                className="pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none w-44 sm:w-52 transition-colors"
              />
            </div>
          )}
          <Btn variant="ghost" onClick={reload} title="Refresh"><RefreshCw className="w-3.5 h-3.5" /></Btn>
          {action}
        </div>
      }
    >
      {loading && <LoadingBlock label="Loading…" />}
      {error && <ErrorBlock error={error} onRetry={reload} />}
      {!loading && !error && children}
    </Panel>
  );
}

function ErrorLine({ message }) {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5">
      <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
      <p className="text-xs text-red-700">{message}</p>
    </div>
  );
}

export { ListShell, ErrorLine };
