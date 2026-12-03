import React from 'react';

/**
 * Reusable rating & review count inputs for Arcade and VR product edit modals in AdminDashboard.
 * Syncs automatically with product detail UI, JSON-LD AggregateRating schema, and Google Search Console.
 */
export default function AdminProductRatingFields({ modalItemData, setModalItemData }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', paddingTop: '6px', borderTop: '1px dashed #e2e8f0' }}>
      <div>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', color: '#64748b', marginBottom: '4px' }}>
          Product Rating (1.0 – 5.0)
        </label>
        <input
          type="number"
          step="0.1"
          min="1"
          max="5"
          value={modalItemData.ratingValue ?? ''}
          onChange={(e) => setModalItemData(prev => ({ ...prev, ratingValue: e.target.value }))}
          placeholder="e.g. 4.8"
          style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '12.5px', fontWeight: '700' }}
        />
      </div>
      <div>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', color: '#64748b', marginBottom: '4px' }}>
          Verified Client Reviews Count
        </label>
        <input
          type="number"
          step="1"
          min="1"
          value={modalItemData.reviewCount ?? ''}
          onChange={(e) => setModalItemData(prev => ({ ...prev, reviewCount: e.target.value }))}
          placeholder="e.g. 34"
          style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '12.5px', fontWeight: '700' }}
        />
      </div>
      <div style={{ gridColumn: '1 / -1', fontSize: '11px', color: '#64748b', lineHeight: 1.4 }}>
        Updates the visible star rating on the product page, Google Product JSON-LD Schema, and Google Search Console automatically.
      </div>
    </div>
  );
}
