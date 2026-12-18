import { useState } from 'react';
import { Trash2, Upload, Images } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { adminApi, assetUrl } from '../../lib/api';
import { Spinner } from '../../components/ui';
import { formatDate } from '../../lib/format';
import { Btn, Field, Panel, inputClass } from '../../components/admin/AdminBits';
import { ListShell } from './shared';

const CATEGORIES = [
  'Clinic Installations',
  'Dental Chairs',
  'Equipment',
  'Utility & Sterilization',
];

export default function GalleryManager({ notify }) {
  const { data, loading, error, reload } = useFetch((signal) => adminApi.gallery({ signal }), []);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('Clinic Installations');
  const [uploading, setUploading] = useState(false);

  const items = data?.data || [];

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fd = new FormData();
    fd.append('image', file);
    fd.append('title', title.trim() || file.name.replace(/\.[^.]+$/, ''));
    fd.append('caption', caption.trim());
    fd.append('category', category);

    setUploading(true);
    try {
      await adminApi.uploadGallery(fd);
      notify('Gallery photo uploaded');
      setTitle('');
      setCaption('');
      reload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete "${item.title}" from the gallery?`)) return;
    try {
      await adminApi.deleteGallery(item._id);
      notify('Gallery photo deleted');
      reload();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <Panel title="Upload gallery photo" subtitle="Photos uploaded here appear on the public /gallery page">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Photo title">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Gamma Premium — Mugalivakkam Clinic"
              className={inputClass}
              maxLength={140}
            />
          </Field>
          <Field label="Category">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Caption (optional)">
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Short note about the installation"
              className={inputClass}
              maxLength={300}
            />
          </Field>
        </div>

        <div className="mt-4">
          <label className="inline-flex items-center gap-2 rounded-xl text-xs font-semibold px-4 py-2.5 bg-blue-950 hover:bg-blue-900 text-white cursor-pointer transition-colors shadow-sm">
            {uploading ? <Spinner className="w-4 h-4 text-white" /> : <Upload className="w-4 h-4" />}
            <span>{uploading ? 'Uploading…' : 'Choose & Upload Photo'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={handleUpload}
              disabled={uploading}
            />
          </label>
          <span className="ml-3 text-xs text-slate-500">JPG, PNG, WebP or AVIF up to 10 MB.</span>
        </div>
      </Panel>

      <ListShell
        title="Uploaded gallery photos"
        subtitle={`${items.length} ${items.length === 1 ? 'photo' : 'photos'} uploaded`}
        loading={loading}
        error={error}
        reload={reload}
      >
        {items.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500 flex flex-col items-center gap-2">
            <Images className="w-8 h-8 text-slate-300" />
            <p>No custom gallery photos uploaded yet. Use the form above to add clinic or installation photos.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((item) => (
              <div
                key={item._id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img
                    src={assetUrl(item.imageUrl)}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-700">
                        {item.category}
                      </span>
                      <h4 className="font-semibold text-sm text-slate-900 truncate">{item.title}</h4>
                    </div>
                    <Btn variant="danger" onClick={() => remove(item)} aria-label={`Delete ${item.title}`}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Btn>
                  </div>
                  {item.caption && <p className="text-xs text-slate-500 line-clamp-2">{item.caption}</p>}
                  <span className="mt-auto text-[11px] text-slate-400 pt-1">
                    Uploaded {formatDate(item.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </ListShell>
    </div>
  );
}
