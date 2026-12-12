namespace Korant.Arayuz
{
    /// <summary>Türlü görünüm modeli bağlanan ekran: ModeliBagla(object) doğru türdeyse Bagla(TModel) çağrılır.</summary>
    public abstract class ModelliEkran<TModel> : Ekran where TModel : class
    {
        public new TModel Model => base.Model as TModel;

        public override void ModeliBagla(object model)
        {
            if (model != null && !(model is TModel))
            {
                UnityEngine.Debug.LogError(GetType().Name + ": beklenen model " + typeof(TModel).Name + ", gelen " + model.GetType().Name, this);
                return;
            }

            base.ModeliBagla(model);
        }

        protected sealed override void ModelBaglandi() => Bagla(Model);

        /// <summary>Model bağlandı (null olabilir): görünümü buradan doldur.</summary>
        protected abstract void Bagla(TModel model);
    }
}
