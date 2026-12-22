import { useLanguage } from '../../context/LanguageContext'

export const defaultConfiguration = {
  chainLength: '45 cm',
  material: 'Argjend 925',
  pendant: 'Pa varëse',
  designNote: '',
  designReference: ''
}

export function isCustomizableProduct(product) {
  return ['necklaces', 'pendants'].includes(product?.categorySlug) || ['Qafore', 'Varëse'].includes(product?.category)
}

export default function ConfiguratorFields({ value, onChange, fields = ['chainLength', 'material', 'pendant', 'designNote', 'designReference'] }) {
  const { t } = useLanguage()
  return <div className="config-grid">
    {fields.includes('chainLength') && <label>{t('lengthLabel')}
      <select name="chainLength" value={value.chainLength} onChange={onChange}>
        {['40 cm', '45 cm', '50 cm', '60 cm'].map(option => <option key={option}>{option}</option>)}
      </select>
    </label>}
    {fields.includes('material') && <label>{t('materialLabel')}
      <select name="material" value={value.material} onChange={onChange}>
        <option value="Argjend 925">{t('silver925')}</option><option value="I veshur me ar">{t('goldPlated')}</option>
      </select>
    </label>}
    {fields.includes('pendant') && <label>{t('pendantLabel')}
      <select name="pendant" value={value.pendant} onChange={onChange}>
        <option value="Pa varëse">{t('pendantNone')}</option><option value="Zemër">{t('pendantHeart')}</option><option value="Yll">{t('pendantStar')}</option><option value="Inicial">{t('pendantInitial')}</option>
      </select>
    </label>}
    {fields.includes('designNote') && <label className="config-note">{t('designNoteLabel')}
      <input name="designNote" maxLength="280" value={value.designNote} onChange={onChange} placeholder={t('designNotePlaceholder')} />
    </label>}
    {fields.includes('designReference') && <label className="config-note">{t('referenceLabel')}
      <input name="designReference" type="url" maxLength="2048" value={value.designReference} onChange={onChange} placeholder="https://…" />
    </label>}
  </div>
}
