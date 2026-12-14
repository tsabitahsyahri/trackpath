"""Draf career_skill_requirements dari O*NET 31.0 (CC BY 4.0, atribusi: O*NET Resource Center).
Pakai: python -m ml.datagen.skills <folder_onet_xlsx> [ml/reference/career_skill_draft.csv]
required_level = Level O*NET dibakukan ke 0-100 (S=(O-L)/(H-L)*100), dibulatkan ke {25,50,75}; maksimum 75 [ASUMSI untuk target SMA]."""
import sys, pathlib
import numpy as np
import pandas as pd

CAREERS = {  # kunci: (nama UI, kode O*NET-SOC proksi). Teknik Sipil opsional.
    "DA":  ("Data Analyst", "15-2051.01"),         # Business Intelligence Analysts; jalur lanjut: 15-2051.00 Data Scientists
    "SWE": ("Software Engineer", "15-1252.00"),
    "UX":  ("UI/UX Designer", "15-1255.00"),
    "DM":  ("Digital Marketing Specialist", "13-1161.00"),
    "BA":  ("Business Analyst", "13-1111.00"),     # Management Analysts (alternatif: 15-1211.00)
    "ACC": ("Akuntan/Auditor", "13-2011.00"),
    "TCH": ("Guru/Pendidik", "25-2031.00"),        # Secondary School Teachers
    "NRS": ("Perawat", "29-1141.00"),
    "LAW": ("Hukum (Advokat/Paralegal)", "23-1011.00"),  # Lawyers; alternatif: 23-2011.00 Paralegals
    "CIV": ("Teknik Sipil (opsional)", "17-2051.00"),
    "DS":  ("Data Scientist (jalur lanjut)", "15-2051.00"),
}
N_KNOW, N_SKILL, N_TOOL = 6, 6, 5


def band(level_std):
    return float(np.clip(np.round(level_std / 25) * 25, 25, 75))


def element_table(df, soc, kind, n):
    d = df[(df["O*NET-SOC Code"] == soc) & (df["Recommend Suppress"] != "Y") & (df["Not Relevant"] != "Y")]
    p = d.pivot_table(index=["Element ID", "Element Name"], columns="Scale ID", values="Data Value").reset_index()
    p = p.dropna(subset=["IM", "LV"])
    p["importance_std"] = (p.IM - 1) / 4 * 100
    p["level_std"] = p.LV / 7 * 100
    p["score"] = p.importance_std * 0.5 + p.level_std * 0.5
    p = p.sort_values("score", ascending=False).head(n)
    p["kind"] = kind; p["required_level"] = p.level_std.map(band); p["level_basis"] = "onet_level_dibakukan"
    return p[["kind", "Element ID", "Element Name", "importance_std", "level_std", "required_level", "level_basis"]]


def main(onet_dir, out):
    o = pathlib.Path(onet_dir)
    ess, trn, kno, sw = (pd.read_excel(o / f"{f}.xlsx") for f in ["Essential Skills", "Transferable Skills", "Knowledge", "Software Skills"])
    sk = pd.concat([ess, trn])
    rows = []
    for key, (name, soc) in CAREERS.items():
        parts = [element_table(kno, soc, "knowledge", N_KNOW), element_table(sk, soc, "skill", N_SKILL)]
        s = sw[(sw["O*NET-SOC Code"] == soc) & (sw["In Demand"] == "Y")]
        t = s.groupby("Workplace Example").size().reset_index().head(N_TOOL)
        tools = pd.DataFrame({"kind": "tool", "Element ID": "", "Element Name": t["Workplace Example"], "importance_std": np.nan,
                              "level_std": np.nan, "required_level": 50.0, "level_basis": "asumsi_tool_in_demand"})
        d = pd.concat(parts + [tools], ignore_index=True)
        d.insert(0, "career_key", key); d.insert(1, "career_name", name); d.insert(2, "onet_soc", soc)
        rows.append(d)
    out_df = pd.concat(rows, ignore_index=True).rename(columns={"Element ID": "element_id", "Element Name": "skill_name"})
    out_df["source"] = "O*NET 31.0 (Aug 2026), CC BY 4.0, O*NET Resource Center"
    out_df.round(1).to_csv(out, index=False)
    print(out_df.groupby("career_key").size().to_dict())
    return out_df


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "ml/reference/career_skill_draft.csv")
