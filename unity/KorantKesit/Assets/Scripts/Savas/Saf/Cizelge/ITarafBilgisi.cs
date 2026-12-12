namespace Korant.Savas
{
    /// <summary>Birim kimliğinden tarafı ('A', 'B', 'N'; bilinmiyorsa '\0').</summary>
    public interface ITarafBilgisi
    {
        char Taraf(int birimId);
    }
}
