import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useTenant } from '../contexts/TenantContext';
import { WorkOrder, Asset, BudgetItem } from '@tallerflow/shared';
import { ArrowLeft, Save, CheckCircle, XCircle, Plus, Trash2, Tag, Wrench } from 'lucide-react';

export function BudgetOrder() {
  const { id } = useParams();
  const { tenantId } = useAuth();
  const { t } = useTenant();
  const navigate = useNavigate();

  const [order, setOrder] = useState<WorkOrder | null>(null);
  const [asset, setAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Ítems del presupuesto
  const [items, setItems] = useState<BudgetItem[]>([]);
  
  // Formulario nuevo ítem
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState<number | ''>(1);
  const [newItemPrice, setNewItemPrice] = useState<number | ''>('');
  const [newItemType, setNewItemType] = useState<'SERVICE' | 'MATERIAL'>('SERVICE');

  useEffect(() => {
    if (!id || !tenantId) return;

    const loadOrder = async () => {
      try {
        const orderRef = doc(db, 'work_orders', id);
        const orderSnap = await getDoc(orderRef);
        if (orderSnap.exists()) {
          const data = { id: orderSnap.id, ...orderSnap.data() } as WorkOrder & { formal_diagnosis?: string };
          setOrder(data);
          
          if (data.items) {
            setItems(data.items);
          }
          
          if (data.asset_id) {
            const assetSnap = await getDoc(doc(db, 'assets', data.asset_id));
            if (assetSnap.exists()) {
              setAsset({ id: assetSnap.id, ...assetSnap.data() } as Asset);
            }
          }
        } else {
          navigate('/orders');
        }
      } catch (err) {
        console.error("Error loading order:", err);
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [id, tenantId, navigate]);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !newItemQty || newItemQty <= 0 || newItemPrice === '') return;

    const newItem: BudgetItem = {
      id: crypto.randomUUID(),
      name: newItemName.trim(),
      quantity: Number(newItemQty),
      unitPrice: Number(newItemPrice),
      type: newItemType
    };

    setItems([...items, newItem]);
    setNewItemName('');
    setNewItemQty(1);
    setNewItemPrice('');
  };

  const handleRemoveItem = (idToRemove: string) => {
    setItems(items.filter(item => item.id !== idToRemove));
  };

  const calculateTotal = () => {
    return items.reduce((total, item) => total + (item.quantity * item.unitPrice), 0);
  };

  const handleShareWhatsApp = () => {
    if (!order || !asset) return;
    
    let text = `Hola! Te enviamos el presupuesto para tu ${t.asset.singular.toLowerCase()} *${asset.identifier}*.\n\n`;
    
    if ((order as any).formal_diagnosis) {
       text += `*Diagnóstico Técnico:*\n${(order as any).formal_diagnosis}\n\n`;
    }
    
    text += `*Detalle de costos:*\n`;
    items.forEach(item => {
       text += `- ${item.quantity}x ${item.name} ($${(item.quantity * item.unitPrice).toLocaleString()})\n`;
    });
    text += `\n*Total estimado:* $${calculateTotal().toLocaleString()}\n\n`;
    text += `Avisanos si estás de acuerdo para que comencemos con el trabajo. ¡Saludos!`;
    
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleSaveState = async (newStatus?: 'PRESUPUESTADO' | 'EN_REPARACION' | 'CANCELADO') => {
    if (!order) return;
    setIsSaving(true);
    try {
      const orderRef = doc(db, 'work_orders', order.id!);
      const updates: any = {
        items: items,
        updated_at: new Date().toISOString()
      };
      
      if (newStatus) {
        updates.status = newStatus;
      }
      
      await updateDoc(orderRef, updates);
      navigate('/orders');
    } catch (error) {
      console.error("Error guardando:", error);
      setIsSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Cargando presupuesto...</div>;
  }

  if (!order) return null;

  const isClosed = ['LISTO_PARA_ENTREGAR', 'ENTREGADO'].includes(order.status);
  const canEditItems = !isClosed && order.status !== 'CANCELADO';

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 font-sans">
      
      <button 
        onClick={() => navigate('/orders')}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft size={20} />
        <span className="font-bold">Volver al Tablero</span>
      </button>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Columna Izquierda: Info y Diagnóstico */}
        <div className="lg:w-1/3 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex items-start justify-between mb-2">
              <h1 className="text-xl font-black text-slate-900 dark:text-white">{order.title}</h1>
              {isClosed && (
                <span className="px-2 py-1 bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 text-xs font-bold rounded uppercase tracking-wider">
                  Solo Lectura
                </span>
              )}
            </div>
            {asset && (
              <p className="text-primary-600 dark:text-primary-400 font-bold mb-4">
                {t.identifier}: {asset.identifier}
              </p>
            )}
            
            <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-2 mt-6">Diagnóstico Formal:</h3>
            <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
              <p className="text-slate-600 dark:text-slate-400 whitespace-pre-wrap text-sm">
                {(order as any).formal_diagnosis || 'Sin diagnóstico formal.'}
              </p>
            </div>
          </div>

          {!isClosed && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white mb-4">Gestión de Aprobación</h3>
              
              <button
                onClick={() => handleSaveState('EN_REPARACION')}
                disabled={isSaving || items.length === 0}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <CheckCircle size={20} />
                Aprobado por Cliente
              </button>
              
              <button
                onClick={() => handleSaveState('CANCELADO')}
                disabled={isSaving}
                className="w-full py-3 bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-900/30 dark:hover:bg-red-900/50 dark:text-red-400 font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <XCircle size={20} />
                Rechazado (Cancelar OT)
              </button>

              {order.status === 'CANCELADO' && (
                <button
                  onClick={() => handleSaveState('PRESUPUESTADO')}
                  disabled={isSaving}
                  className="w-full mt-2 py-3 bg-blue-100 hover:bg-blue-200 text-blue-700 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 dark:text-blue-400 font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Save size={20} />
                  Restaurar a Presupuestado
                </button>
              )}

              <hr className="border-slate-200 dark:border-slate-700 my-4" />

              <button
                onClick={() => handleSaveState()}
                disabled={isSaving}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-200 font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Save size={20} />
                Guardar Borrador
              </button>
            </div>
          )}
        </div>

        {/* Columna Derecha: Tabla de Costos */}
        <div className="lg:w-2/3 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 flex flex-col h-full">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Costos y Presupuesto</h2>
            
            {/* Formulario Carga Rápida */}
            {canEditItems && (
              <form onSubmit={handleAddItem} className="flex flex-wrap items-end gap-3 mb-8 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-xs font-bold text-slate-500 mb-1">Descripción</label>
                  <input
                    type="text"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder="Ej: Cambio de aceite"
                    className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="w-24">
                  <label className="block text-xs font-bold text-slate-500 mb-1">Cant.</label>
                  <input
                    type="number"
                    min="1"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="w-32">
                  <label className="block text-xs font-bold text-slate-500 mb-1">Precio Unit.</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value ? Number(e.target.value) : '')}
                    placeholder="$0.00"
                    className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="w-32">
                  <label className="block text-xs font-bold text-slate-500 mb-1">Tipo</label>
                  <select
                    value={newItemType}
                    onChange={(e) => setNewItemType(e.target.value as 'SERVICE' | 'MATERIAL')}
                    className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="SERVICE">Mano Obra</option>
                    <option value="MATERIAL">Repuesto</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={!newItemName.trim() || newItemPrice === '' || newItemQty === ''}
                  className="h-[42px] px-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center disabled:opacity-50"
                >
                  <Plus size={20} />
                </button>
              </form>
            )}

            {/* Tabla de Ítems */}
            <div className="flex-1 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-200 dark:border-slate-700">
                    <th className="pb-3 text-sm font-bold text-slate-500">Descripción</th>
                    <th className="pb-3 text-sm font-bold text-slate-500 w-24">Cant.</th>
                    <th className="pb-3 text-sm font-bold text-slate-500 w-32 text-right">Unitario</th>
                    <th className="pb-3 text-sm font-bold text-slate-500 w-32 text-right">Subtotal</th>
                    {canEditItems && <th className="pb-3 w-12"></th>}
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500 text-sm">
                        No hay ítems en este presupuesto. Agrega uno arriba.
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => (
                      <tr key={item.id} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            {item.type === 'SERVICE' ? (
                              <Wrench size={14} className="text-slate-400" />
                            ) : (
                              <Tag size={14} className="text-slate-400" />
                            )}
                            <span className="font-medium text-slate-900 dark:text-white">{item.name}</span>
                          </div>
                        </td>
                        <td className="py-4 text-slate-600 dark:text-slate-400">{item.quantity}</td>
                        <td className="py-4 text-right text-slate-600 dark:text-slate-400">
                          ${item.unitPrice.toLocaleString()}
                        </td>
                        <td className="py-4 text-right font-bold text-slate-900 dark:text-white">
                          ${(item.quantity * item.unitPrice).toLocaleString()}
                        </td>
                        {canEditItems && (
                          <td className="py-4 text-right">
                            <button
                              onClick={() => handleRemoveItem(item.id)}
                              className="text-red-500 hover:text-red-700 p-1"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Total y Acciones */}
            <div className="mt-8 pt-6 border-t-2 border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between mb-6">
                <span className="text-lg font-bold text-slate-500">Total Presupuestado</span>
                <span className="text-3xl font-black text-slate-900 dark:text-white">
                  ${calculateTotal().toLocaleString()}
                </span>
              </div>
              
              {!isClosed && (
                <button
                  onClick={handleShareWhatsApp}
                  disabled={items.length === 0}
                  className="w-full py-3 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  Compartir por WhatsApp
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
