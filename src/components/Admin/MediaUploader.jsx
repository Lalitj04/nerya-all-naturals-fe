import { useState } from 'react';
import PropTypes from 'prop-types';
import * as mediaService from '../../services/mediaService';
import { ErrorMessage } from '../common';

/**
 * Reusable image uploader for admin forms (T39). Uploads via the Media API and
 * reports the created MediaAsset back to the parent so it can collect the
 * `mediaAssetIds` for product/category/blog create/update requests. If the
 * owning entity id isn't known yet (e.g. a brand-new product), the asset is
 * still uploaded and its id returned for the parent to attach.
 */
const MediaUploader = ({
  category,
  productId,
  categoryId,
  blogId,
  onUploaded,
  existing = [],
  onRemove,
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [altText, setAltText] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const asset = await mediaService.uploadMedia(file, {
        category,
        altText: altText || undefined,
        sortOrder: existing.length,
        productId,
        categoryId,
        blogId,
      });
      onUploaded(asset);
      setAltText('');
    } catch (err) {
      setError(err.apiError || { message: 'Upload failed' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemove = async (asset) => {
    try {
      await mediaService.deleteMedia(asset.id);
      onRemove?.(asset);
    } catch (err) {
      setError(err.apiError || { message: 'Failed to remove image' });
    }
  };

  return (
    <div className="admin-media-uploader">
      {error && <ErrorMessage error={error} />}
      <div className="admin-media-thumbs">
        {existing.map((asset) => (
          <div key={asset.id} className="admin-media-thumb">
            <img src={asset.publicUrl} alt={asset.altText || ''} />
            {onRemove && (
              <button
                type="button"
                className="admin-media-remove"
                onClick={() => handleRemove(asset)}
                aria-label="Remove image"
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="admin-media-controls">
        <input
          type="text"
          placeholder="Alt text (optional)"
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
        />
        <label className="admin-btn small">
          {uploading ? 'Uploading…' : 'Upload image'}
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            disabled={uploading}
            hidden
          />
        </label>
      </div>
    </div>
  );
};

MediaUploader.propTypes = {
  category: PropTypes.string.isRequired,
  productId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  categoryId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  blogId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onUploaded: PropTypes.func.isRequired,
  existing: PropTypes.array,
  onRemove: PropTypes.func,
};

export { MediaUploader };
