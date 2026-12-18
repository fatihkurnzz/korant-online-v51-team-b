namespace Korant.Motor
{
    public static class TekKanal
    {
        // Ses iş parçacığı. Unity çağrısı, kilit veya ara bellek kullanma.
        // Yalnız tam örnekleri karıştır. Kanalları toplarken ses seviyesini yükseltme.
        public static void Karistir(float[] veri,int kanal)
        {
            if(veri==null || kanal<2 || kanal>veri.Length) return;
            if(kanal==2)
            {
                for(int i=0;i+1<veri.Length;i+=2)
                {
                    float orta=veri[i]*.5f+veri[i+1]*.5f;
                    veri[i]=veri[i+1]=orta;
                }
                return;
            }
            for(int i=0;i<=veri.Length-kanal;i+=kanal)
            {
                double toplam=0;
                for(int j=0;j<kanal;j++) toplam+=veri[i+j];
                float orta=(float)(toplam/kanal);
                for(int j=0;j<kanal;j++) veri[i+j]=orta;
            }
        }
    }
}
