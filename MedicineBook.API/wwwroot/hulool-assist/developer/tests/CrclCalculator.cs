// Hulool 360° – Creatinine clearance (Cockcroft-Gault): reference C# port for the ASP.NET Core 8 backend.
// Must reproduce crcl-test-vectors.json within 0.05 mL/min (see README-CRCL.md).
using System;
using System.Collections.Generic;

public enum ScrUnit { UmolPerL, MgPerDl }
public sealed record CrclInput(char Sex, double Age, double WeightKg, double? HeightCm, double Scr, ScrUnit Unit);
public sealed record CrclResult(bool Valid, string? Reason, string? WeightUsed, double? WeightKg, double? Crcl,
    double? CrclActual, double? IbwKg, double? CrclIbw, double? AdjBwKg, double? CrclAdjBw, double? Bmi, double ScrMgDl);

public static class CrclCalculator
{
    public static CrclResult Calculate(CrclInput i)
    {
        var lim = new List<string>();
        if (i.Age < 18) lim.Add("age<18"); else if (i.Age > 120) lim.Add("age>120");
        if (i.WeightKg < 20 || i.WeightKg > 350) lim.Add("weight");
        if (i.HeightCm is double h && (h < 120 || h > 230)) lim.Add("height");
        if (i.Unit == ScrUnit.UmolPerL && (i.Scr < 20 || i.Scr > 2000)) lim.Add("creatinine");
        if (i.Unit == ScrUnit.MgPerDl && (i.Scr < 0.2 || i.Scr > 22.6)) lim.Add("creatinine");
        double scr = i.Unit == ScrUnit.UmolPerL ? i.Scr / 88.4 : i.Scr;
        if (lim.Count > 0) return new(false, "out of range: " + string.Join(", ", lim), null, null, null, null, null, null, null, null, null, scr);

        double f = char.ToLowerInvariant(i.Sex) == 'f' ? 0.85 : 1.0;
        double K(double w) => (140 - i.Age) * w * f / (72 * scr);
        double actual = K(i.WeightKg);
        if (i.HeightCm is not double ht)
            return new(true, null, "actual", i.WeightKg, actual, actual, null, null, null, null, null, scr);

        double ibw = (f < 1 ? 45.5 : 50.0) + 2.3 * (ht / 2.54 - 60);   // Devine
        double bmi = i.WeightKg / Math.Pow(ht / 100, 2);
        double? adj = i.WeightKg > ibw ? ibw + 0.4 * (i.WeightKg - ibw) : null;
        string use; double w;
        if (bmi < 18.5) { use = "actual"; w = i.WeightKg; }
        else if (bmi < 25) { if (i.WeightKg < ibw) { use = "actual"; w = i.WeightKg; } else { use = "ibw"; w = ibw; } }
        else if (adj is double a) { use = "adj"; w = a; } else { use = "actual"; w = i.WeightKg; }
        return new(true, null, use, w, K(w), actual, ibw, K(ibw), adj, adj is double a2 ? K(a2) : null, bmi, scr);
    }
}
