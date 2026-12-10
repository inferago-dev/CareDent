import { useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { adminApi, downloadProtectedFile } from '../../lib/api';
import { Spinner } from '../../components/ui';
import { formatDate, formatFileSize } from '../../lib/format';
import { Btn, DataTable, Td } from '../../components/admin/AdminBits';
import { ListShell } from './shared';

function Documents({ notify }) {
  const { data, loading, error, reload } = useFetch((signal) => adminApi.documents({ signal }), []);
  const [uploading, setUploading] = useState(false);
  const items = data?.data || [];

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', file.name);
    fd.append('category', 'Manual');
    fd.append('isPublic', 'true');

    setUploading(true);
    try {
      await adminApi.uploadDocument(fd);
      notify('Document uploaded');
      reload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const remove = async (doc) => {
    if (!window.confirm(`Delete "${doc.title}"?`)) return;
    try {
      await adminApi.deleteDocument(doc._id);
      notify('Document deleted');
      reload();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <ListShell
      title="Documents" subtitle="Manuals, brochures and warranty certificates"
      loading={loading} error={error} reload={reload}
      action={
        <label className="inline-flex items-center gap-1.5 rounded-xl text-xs font-semibold px-3.5 py-2 bg-blue-950 hover:bg-blue-900 text-white cursor-pointer transition-colors shadow-sm">
          {uploading ? <Spinner className="w-3.5 h-3.5 text-white" /> : <Upload className="w-3.5 h-3.5" />}
          <span>{uploading ? 'Uploading…' : 'Upload'}</span>
          <input type="file" accept="application/pdf,image/*" className="hidden" onChange={upload} disabled={uploading} />
        </label>
      }
    >
      <DataTable head={['Title', 'Category', 'Size', 'Visibility', 'Uploaded', '']} empty="No documents uploaded yet.">
        {items.map((doc) => (
          <tr key={doc._id}>
            <Td className="text-slate-900 font-semibold">{doc.title}</Td>
            <Td>{doc.category}</Td>
            <Td>{doc.fileSize ? formatFileSize(doc.fileSize) : '—'}</Td>
            <Td>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                doc.isPublic
                  ? 'bg-cyan-50 text-cyan-700 border-cyan-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}>
                {doc.isPublic ? 'Public' : (doc.user?.name || 'Private')}
              </span>
            </Td>
            <Td>{formatDate(doc.createdAt)}</Td>
            <Td>
              <div className="flex items-center gap-1.5 justify-end">
                <button
                  type="button"
                  onClick={() => downloadProtectedFile(doc.fileUrl, doc.title || 'document').catch((err) => notify(err.message, 'error'))}
                  aria-label={`Download ${doc.title}`}
                  className="inline-flex items-center gap-1.5 rounded-xl text-xs font-semibold px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-cyan-300 hover:text-cyan-700 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <Btn variant="danger" onClick={() => remove(doc)}><Trash2 className="w-3.5 h-3.5" /></Btn>
              </div>
            </Td>
          </tr>
        ))}
      </DataTable>
    </ListShell>
  );
}

export default Documents;
