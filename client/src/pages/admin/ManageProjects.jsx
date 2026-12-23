import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  CheckCircle,
  AlertCircle,
  FolderGit2,
  Search,
  Sparkles,
  Image as ImageIcon,
  Film,
} from 'lucide-react';
import { selectIsAuthenticated } from '../../features/auth/authSlice';
import {
  useGetAllProjectsAdminQuery,
  useDeleteProjectMutation,
} from '../../features/projects/projectsApiSlice';
import Modal from '../../components/common/Modal';
import Tag from '../../components/common/Tag';
import { Skeleton } from '../../components/common/Skeleton';
import { deriveProjectCategory } from '../../data/projectPresentation';
import { resolveMediaUrl } from '../../config/siteConfig';

export const ManageProjects = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { data: projects, isLoading } = useGetAllProjectsAdminQuery(undefined, {
    skip: !isAuthenticated,
  });
  const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();

  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'published' | 'draft'
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const filteredProjects = useMemo(() => {
    const list = Array.isArray(projects) ? projects : [];
    const query = searchQuery.trim().toLowerCase();

    return list.filter((project) => {
      if (statusFilter === 'published' && !project.isPublished) return false;
      if (statusFilter === 'draft' && project.isPublished) return false;
      if (!query) return true;

      return (
        (project.title || '').toLowerCase().includes(query) ||
        (project.slug || '').toLowerCase().includes(query) ||
        (project.category || '').toLowerCase().includes(query) ||
        (Array.isArray(project.techStack) &&
          project.techStack.some((t) => t.toLowerCase().includes(query)))
      );
    });
  }, [projects, searchQuery, statusFilter]);

  const handleDelete = async (id) => {
    try {
      await deleteProject(id).unwrap();
      setDeleteConfirmId(null);
      setFeedback({
        type: 'success',
        message: 'Project deleted successfully.',
      });
      setTimeout(() => setFeedback({ type: '', message: '' }), 4000);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.data?.message || 'Failed to delete project.',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Manage Projects</h1>
          <p className="text-xs text-slate-400 mt-1">
            Create, edit, preview, and publish engineering case studies with full Project Details control.
          </p>
        </div>

        <Link
          to="/admin/projects/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors shadow-md shadow-blue-600/30 self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Create New Project</span>
        </Link>
      </div>

      {/* Feedback Banner */}
      {feedback.message && (
        <div
          role="status"
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-950/80 border border-emerald-800 text-emerald-300'
              : 'bg-red-950/80 border border-red-800 text-red-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle size={16} />
          ) : (
            <AlertCircle size={16} />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Search & Status Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/50 border border-slate-800 rounded-2xl p-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={14}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search projects by title, slug, category, or tech..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-slate-800 self-start sm:self-auto">
          {[
            { key: 'all', label: `All (${projects?.length || 0})` },
            {
              key: 'published',
              label: `Published (${(projects || []).filter((p) => p.isPublished).length})`,
            },
            {
              key: 'draft',
              label: `Draft (${(projects || []).filter((p) => !p.isPublished).length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                statusFilter === tab.key
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Table / List */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-mono uppercase tracking-wider">
                  <th className="py-3.5 px-4">Project Case Study</th>
                  <th className="py-3.5 px-4">Tech Stack</th>
                  <th className="py-3.5 px-4">Assets &amp; Depth</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredProjects.map((project) => {
                  const imagesCount =
                    project.images?.length || (project.coverImageUrl ? 1 : 0);
                  const videosCount =
                    project.videos?.length || (project.demoVideoUrl ? 1 : 0);
                  const featuresCount = project.features?.length || 0;
                  const challengesCount = project.challenges?.length || 0;
                  const categoryLabel = deriveProjectCategory(
                    project.techStack || [],
                    project
                  );

                  return (
                    <tr
                      key={project._id}
                      className="hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-11 rounded-lg bg-slate-800 overflow-hidden shrink-0 border border-slate-700/60">
                            {project.coverImageUrl ? (
                              <img
                                src={resolveMediaUrl(project.coverImageUrl)}
                                alt={project.title}
                                className="w-full h-full object-cover object-top"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-600">
                                <FolderGit2 size={18} />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-100 text-sm flex items-center gap-2 flex-wrap">
                              <span className="truncate">{project.title}</span>
                              {project.isFeatured && (
                                <span className="inline-flex items-center gap-1 text-[10px] bg-blue-950 text-blue-300 border border-blue-800 px-1.5 py-0.5 rounded-full font-sans">
                                  <Sparkles size={9} />
                                  Featured
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                              <span className="text-sky-400/80 font-mono text-[10px] uppercase">
                                {categoryLabel}
                              </span>
                              <span className="text-slate-600">·</span>
                              <span className="text-slate-500 font-mono text-[11px]">
                                /{project.slug}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {project.techStack?.slice(0, 3).map((t, idx) => (
                            <Tag key={idx} size="xs">
                              {t}
                            </Tag>
                          ))}
                          {project.techStack?.length > 3 && (
                            <span className="text-[10px] text-slate-500 font-mono self-center">
                              +{project.techStack.length - 3}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/60 text-slate-300">
                            <ImageIcon size={10} className="text-sky-400" />
                            {imagesCount}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/60 text-slate-300">
                            <Film size={10} className="text-amber-400" />
                            {videosCount}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
                            {featuresCount} cap · {challengesCount} chal
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            project.isPublished
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : 'bg-amber-950 text-amber-400 border border-amber-800'
                          }`}
                        >
                          {project.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/projects/${project.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                            title="View Live Case Study"
                            aria-label={`View ${project.title} on live site`}
                          >
                            <Eye size={14} />
                          </Link>
                          <Link
                            to={`/admin/projects/${project._id}/edit`}
                            className="p-1.5 rounded-lg bg-blue-950/80 hover:bg-blue-900 border border-blue-800 text-blue-300 transition-colors"
                            title="Open in Project Studio"
                            aria-label={`Edit ${project.title}`}
                          >
                            <Edit2 size={14} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(project._id)}
                            className="p-1.5 rounded-lg bg-red-950/80 hover:bg-red-900 border border-red-800 text-red-300 transition-colors"
                            title="Delete Project"
                            aria-label={`Delete ${project.title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 px-4 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 mx-auto">
              <FolderGit2 size={20} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-200">
                {searchQuery || statusFilter !== 'all'
                  ? 'No projects match your current filter'
                  : 'No projects created yet'}
              </p>
              <p className="text-xs text-slate-500">
                {searchQuery || statusFilter !== 'all'
                  ? 'Try clearing your search query or switching status tabs.'
                  : 'Launch the Project Studio to publish your first engineering case study.'}
              </p>
            </div>
            {!searchQuery && statusFilter === 'all' && (
              <Link
                to="/admin/projects/new"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors"
              >
                <Plus size={14} />
                <span>Create First Project</span>
              </Link>
            )}
          </div>
        )}
      </div>

      {/* DELETE CONFIRM MODAL */}
      <Modal
        isOpen={Boolean(deleteConfirmId)}
        onClose={() => setDeleteConfirmId(null)}
        title="Confirm Project Deletion"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-300 leading-relaxed">
            Are you sure you want to permanently delete this project and all associated public comments? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDeleteConfirmId(null)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleDelete(deleteConfirmId)}
              disabled={isDeleting}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold shadow-md shadow-red-600/30 disabled:opacity-50"
            >
              {isDeleting ? 'Deleting...' : 'Delete Permanently'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ManageProjects;
