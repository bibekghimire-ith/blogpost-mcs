import React, { useState, useEffect, useRef } from 'react';
import { Form, Button, Card, Spinner, Badge } from 'react-bootstrap';
import { FiSave, FiX, FiImage, FiEdit2, FiEye } from 'react-icons/fi';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { categoriesAPI, postsAPI } from '../services/api';
import { resolveMediaUrl } from '../utils/media';

const PostForm = ({ initialData, onSubmit, onCancel, isSubmitting }) => {
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        excerpt: '',
        categoryId: '',
        subcategoryId: '',
        featuredImage: '',
        status: 'DRAFT',
        additionalImages: [],
        ...initialData
    });

    const [activeTab, setActiveTab] = useState('write'); // 'write' or 'preview'

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [uploadingAdditionalImages, setUploadingAdditionalImages] = useState(false);
    const fileInputRef = useRef(null);
    const additionalFileInputRef = useRef(null);
    const contentInputRef = useRef(null);

    const insertMarkdown = (snippet, wrapSelection = false) => {
        const textarea = contentInputRef.current;
        if (!textarea) {
            setFormData(prev => ({ ...prev, content: `${prev.content || ''}${snippet}` }));
            return;
        }

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const current = formData.content || '';
        const selected = current.slice(start, end);
        const insertText = wrapSelection ? `${snippet}${selected}${snippet}` : snippet;
        const next = `${current.slice(0, start)}${insertText}${current.slice(end)}`;
        setFormData(prev => ({ ...prev, content: next }));

        setTimeout(() => {
            textarea.focus();
            const cursor = start + insertText.length;
            textarea.setSelectionRange(cursor, cursor);
        }, 0);
    };

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await categoriesAPI.getAllCategories();
                setCategories(res.data);
            } catch (error) {
                console.error('Failed to load categories', error);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    // Drag-and-drop upload for featured image
    const handleImageUpload = async (e) => {
        const file = e.target.files ? e.target.files[0] : e.dataTransfer.files[0];
        if (!file) return;
        setUploadingImage(true);
        const imgData = new FormData();
        imgData.append('file', file);
        try {
            const res = await postsAPI.uploadPostImage(imgData);
            const url = typeof res.data === 'string' ? res.data : res.data.url;
            setFormData(prev => ({ ...prev, featuredImage: url }));
        } catch (error) {
            console.error('Error uploading post image:', error);
            alert('Failed to upload image. Please try again.');
        } finally {
            setUploadingImage(false);
            if (e.target.value !== undefined) e.target.value = null;
        }
    };

    // Drag-and-drop upload for additional images
    const handleAdditionalImageUpload = async (e) => {
        const files = Array.from(e.target.files ? e.target.files : e.dataTransfer.files);
        if (files.length === 0) return;
        setUploadingAdditionalImages(true);
        const uploadedUrls = [];
        for (const file of files) {
            const imgData = new FormData();
            imgData.append('file', file);
            try {
                const res = await postsAPI.uploadPostImage(imgData);
                const url = typeof res.data === 'string' ? res.data : res.data.url;
                uploadedUrls.push(url);
            } catch (error) {
                console.error('Error uploading additional image:', error);
                alert(`Failed to upload ${file.name}.`);
            }
        }
        if (uploadedUrls.length > 0) {
            setFormData(prev => ({
                ...prev,
                additionalImages: [...(prev.additionalImages || []), ...uploadedUrls]
            }));
        }
        setUploadingAdditionalImages(false);
        if (e.target.value !== undefined) e.target.value = null;
    };

    const removeAdditionalImage = (indexToRemove) => {
        setFormData(prev => ({
            ...prev,
            additionalImages: prev.additionalImages.filter((_, index) => index !== indexToRemove)
        }));
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    if (loading) return <div className="text-center p-5"><Spinner animation="border" variant="primary" /></div>;

    return (
        <Form onSubmit={handleSubmit}>
            <Card className="border-0 shadow-sm mb-4">
                <Card.Body className="p-4 p-md-5">
                    <h4 className="mb-4 d-flex align-items-center gap-2">
                        <span className="bg-primary text-white d-inline-flex align-items-center justify-content-center rounded-circle" style={{ width: 32, height: 32, fontSize: '1rem' }}>1</span>
                        Basic Information
                    </h4>

                    <Form.Group className="mb-4">
                        <Form.Label>Post Title</Form.Label>
                        <Form.Control
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter an engaging title"
                            required
                            className="form-control-lg"
                        />
                    </Form.Group>

                    <Form.Group className="mb-4">
                        <Form.Label>Excerpt</Form.Label>
                        <Form.Control
                            as="textarea"
                            name="excerpt"
                            rows={2}
                            value={formData.excerpt}
                            onChange={handleChange}
                            placeholder="Write a brief summary to hook readers..."
                        />
                    </Form.Group>

                    <div className="row">
                        <div className="col-md-6 mb-4">
                            <Form.Group>
                                <Form.Label>Category</Form.Label>
                                <Form.Select
                                    name="categoryId"
                                    value={formData.categoryId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select a Category</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </div>

                        <div className="col-md-6 mb-4">
                            <Form.Group>
                                <Form.Label>Status</Form.Label>
                                <Form.Select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                >
                                    <option value="DRAFT">Draft</option>
                                    <option value="PUBLISHED">Published</option>
                                    <option value="ARCHIVED">Archived</option>
                                </Form.Select>
                            </Form.Group>
                        </div>
                    </div>
                </Card.Body>
            </Card>

            <Card className="border-0 shadow-sm mb-4">
                <Card.Body className="p-4 p-md-5">
                    <h4 className="mb-4 d-flex align-items-center gap-2">
                        <span className="bg-primary text-white d-inline-flex align-items-center justify-content-center rounded-circle" style={{ width: 32, height: 32, fontSize: '1rem' }}>2</span>
                        Media & Content
                    </h4>

                    <Form.Group className="mb-4">
                        <Form.Label className="d-flex align-items-center gap-2"><FiImage /> Featured Image</Form.Label>
                        <div className="d-flex gap-2 mb-2" onDrop={handleImageUpload} onDragOver={e => e.preventDefault()} style={{ border: '2px dashed #6c757d', borderRadius: 8, padding: 8 }}>
                            {formData.featuredImage && (formData.featuredImage.startsWith('uploads/') || formData.featuredImage.includes('/uploads/')) ? (
                                <div className="flex-grow-1 d-flex align-items-center p-2 rounded border border-secondary" style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
                                    <Badge bg="success" className="me-3 px-2 py-1"><FiImage className="me-1" /> Secure Local Upload</Badge>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-danger ms-auto"
                                        onClick={() => setFormData(prev => ({ ...prev, featuredImage: '' }))}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ) : (
                                <div className="flex-grow-1 p-2 border border-secondary rounded text-muted small" style={{ background: 'var(--bg-surface)' }}>
                                    Drag & drop or click to upload.
                                </div>
                            )}
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageUpload}
                                accept="image/jpeg, image/png, image/webp"
                                style={{ display: 'none' }}
                            />
                            <Button
                                variant="outline-primary"
                                onClick={() => fileInputRef.current.click()}
                                disabled={uploadingImage}
                                className="d-flex align-items-center gap-2"
                            >
                                {uploadingImage ? <Spinner animation="border" size="sm" /> : 'Upload File'}
                            </Button>
                        </div>
                        <Form.Text className="text-muted">Upload a featured image. Larger files are resized and optimized on the server. Alt text for accessibility:</Form.Text>
                        <Form.Control
                            type="text"
                            name="featuredImageAlt"
                            value={formData.featuredImageAlt || ''}
                            onChange={e => setFormData(prev => ({ ...prev, featuredImageAlt: e.target.value }))}
                            placeholder="Describe the image (for screen readers)"
                            className="mt-2"
                        />

                        {formData.featuredImage && (
                            <div className="mt-3 rounded overflow-hidden shadow-sm" style={{ height: '200px', width: '100%', maxWidth: '400px' }}>
                                <img
                                    src={resolveMediaUrl(formData.featuredImage)}
                                    alt="Featured Preview"
                                    className="w-100 h-100 object-fit-cover"
                                />
                            </div>
                        )}
                    </Form.Group>

                    <Form.Group className="mb-4">
                        <Form.Label className="d-flex align-items-center gap-2"><FiImage /> Additional Images</Form.Label>
                        <div className="d-flex gap-2 mb-2" onDrop={handleAdditionalImageUpload} onDragOver={e => e.preventDefault()} style={{ border: '2px dashed #6c757d', borderRadius: 8, padding: 8 }}>
                            <input
                                type="file"
                                ref={additionalFileInputRef}
                                onChange={handleAdditionalImageUpload}
                                accept="image/jpeg, image/png, image/webp"
                                multiple
                                style={{ display: 'none' }}
                            />
                            <Button
                                variant="outline-primary"
                                onClick={() => additionalFileInputRef.current.click()}
                                disabled={uploadingAdditionalImages}
                                className="d-flex align-items-center gap-2"
                            >
                                {uploadingAdditionalImages ? <Spinner animation="border" size="sm" /> : 'Upload Additional Images'}
                            </Button>
                        </div>
                        <Form.Text className="text-muted">Upload multiple images. Large files are resized and optimized on the server. You can copy their URLs to embed them in markdown.</Form.Text>

                        {formData.additionalImages && formData.additionalImages.length > 0 && (
                            <div className="d-flex flex-wrap gap-3 mt-3">
                                {formData.additionalImages.map((url, index) => (
                                    <div key={index} className="position-relative border rounded p-1 shadow-sm" style={{ width: '150px' }}>
                                        <div className="rounded overflow-hidden" style={{ height: '100px' }}>
                                            <img
                                                src={resolveMediaUrl(url)}
                                                alt={formData.additionalImagesAlt && formData.additionalImagesAlt[index] ? formData.additionalImagesAlt[index] : `Additional ${index + 1}`}
                                                className="w-100 h-100 object-fit-cover"
                                            />
                                        </div>
                                        <Form.Control
                                            type="text"
                                            size="sm"
                                            className="mt-1 mb-1"
                                            placeholder="Alt text for accessibility"
                                            value={formData.additionalImagesAlt && formData.additionalImagesAlt[index] ? formData.additionalImagesAlt[index] : ''}
                                            onChange={e => {
                                                const altArr = [...(formData.additionalImagesAlt || [])];
                                                altArr[index] = e.target.value;
                                                setFormData(prev => ({ ...prev, additionalImagesAlt: altArr }));
                                            }}
                                        />
                                        <div className="mt-2 mb-1 text-center">
                                            <Button
                                                variant="outline-secondary"
                                                size="sm"
                                                className="w-100 d-flex justify-content-center align-items-center"
                                                onClick={() => {
                                                    navigator.clipboard.writeText(`![${formData.additionalImagesAlt && formData.additionalImagesAlt[index] ? formData.additionalImagesAlt[index] : 'Image'}](${url})`);
                                                    alert('Markdown copied to clipboard!');
                                                }}
                                                title="Copy Markdown"
                                                style={{ fontSize: '0.75rem', padding: '0.2rem' }}
                                            >
                                                Copy MD
                                            </Button>
                                        </div>
                                        <button
                                            type="button"
                                            className="btn btn-danger btn-sm position-absolute rounded-circle d-flex p-1"
                                            style={{ top: '-10px', right: '-10px' }}
                                            onClick={() => removeAdditionalImage(index)}
                                            title="Remove image"
                                        >
                                            <FiX size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Form.Group>

                    <div className="mb-4">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <Form.Label className="mb-0">Post Content</Form.Label>
                            <Badge bg="secondary" className="fw-normal">Markdown Supported</Badge>
                        </div>
                        <Form.Text className="text-muted d-block mb-2">
                            Quick help: use markdown for headings, formatting, links, and images. HTML tags like &lt;br&gt; and &lt;hr&gt; are not supported.
                        </Form.Text>

                        <div className="d-flex flex-wrap gap-2 mb-3">
                            <Button variant="outline-secondary" size="sm" onClick={() => insertMarkdown('**bold**')} type="button">Bold</Button>
                            <Button variant="outline-secondary" size="sm" onClick={() => insertMarkdown('*italic*')} type="button">Italic</Button>
                            <Button variant="outline-secondary" size="sm" onClick={() => insertMarkdown('\n## Heading\n')} type="button">Heading</Button>
                            <Button variant="outline-secondary" size="sm" onClick={() => insertMarkdown('\n---\n')} type="button">Divider</Button>
                            <Button variant="outline-secondary" size="sm" onClick={() => insertMarkdown('[link text](https://example.com)')} type="button">Link</Button>
                            <Button variant="outline-secondary" size="sm" onClick={() => insertMarkdown('![alt text](image-url)')} type="button">Image</Button>
                        </div>

                        <details className="mb-3" style={{ color: 'var(--text-secondary)' }}>
                            <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Markdown Cheat Sheet</summary>
                            <div className="mt-2" style={{ fontSize: '0.9rem' }}>
                                <div><code># Heading 1</code></div>
                                <div><code>## Heading 2</code></div>
                                <div><code>**bold**</code>, <code>*italic*</code></div>
                                <div><code>- list item</code></div>
                                <div><code>[link](url)</code></div>
                                <div><code>![alt text](url)</code></div>
                                <div><code>---</code> for horizontal rule</div>
                            </div>
                        </details>

                        <div className="d-flex border-bottom border-secondary mb-3">
                            <button
                                type="button"
                                className={`btn btn-link py-2 px-3 text-decoration-none d-flex align-items-center gap-2 ${activeTab === 'write' ? 'text-primary border-bottom border-primary border-2' : 'text-muted'}`}
                                onClick={() => setActiveTab('write')}
                                style={{ borderRadius: 0, marginBottom: -1 }}
                            >
                                <FiEdit2 size={16} /> Write
                            </button>
                            <button
                                type="button"
                                className={`btn btn-link py-2 px-3 text-decoration-none d-flex align-items-center gap-2 ${activeTab === 'preview' ? 'text-primary border-bottom border-primary border-2' : 'text-muted'}`}
                                onClick={() => setActiveTab('preview')}
                                style={{ borderRadius: 0, marginBottom: -1 }}
                            >
                                <FiEye size={16} /> Preview
                            </button>
                        </div>

                        {activeTab === 'write' ? (
                            <Form.Control
                                as="textarea"
                                name="content"
                                rows={15}
                                value={formData.content}
                                onChange={handleChange}
                                placeholder="# Heading 1&#10;&#10;Write your post content here using markdown..."
                                required
                                ref={contentInputRef}
                                className="font-monospace bg-surface border-secondary"
                                style={{ color: 'var(--text-primary)' }}
                            />
                        ) : (
                            <div
                                className="bg-surface p-3 border border-secondary rounded font-monospace overflow-auto"
                                style={{ color: 'var(--text-primary)', minHeight: '380px', maxHeight: '600px' }}
                            >
                                {formData.content ? (
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {formData.content}
                                    </ReactMarkdown>
                                ) : (
                                    <span className="text-muted italic">Nothing to preview...</span>
                                )}
                            </div>
                        )}
                    </div>
                </Card.Body>
            </Card>

            <div className="d-flex justify-content-between align-items-center pt-3 border-top border-secondary">
                <Button variant="outline-secondary" type="button" onClick={onCancel} className="d-flex align-items-center gap-2">
                    <FiX /> Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={isSubmitting} className="d-flex align-items-center gap-2 px-4">
                    {isSubmitting ? <Spinner size="sm" /> : <FiSave />}
                    {isSubmitting ? 'Saving...' : 'Save Post'}
                </Button>
            </div>
        </Form>
    );
};

export default PostForm;
