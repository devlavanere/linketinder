import type { IVaga } from '../models';

export type NivelAfinidade = 'alta' | 'media' | 'baixa';

export class AfinidadeService {
    extrairCompetenciasPorEmpresa(vagas: IVaga[]): Map<string, string[]> {
        const mapaPorEmpresa = new Map<string, Map<string, string>>();

        for (const vaga of vagas) {
            let skillsEmpresa = mapaPorEmpresa.get(vaga.idEmpresa);
            if (!skillsEmpresa) {
                skillsEmpresa = new Map<string, string>();
                mapaPorEmpresa.set(vaga.idEmpresa, skillsEmpresa);
            }

            for (const skill of vaga.competencias) {
                const limpa = skill.trim();
                if (!limpa) continue;
                const chave = limpa.toLowerCase();
                if (!skillsEmpresa.has(chave)) {
                    skillsEmpresa.set(chave, limpa);
                }
            }
        }

        const resultado = new Map<string, string[]>();
        mapaPorEmpresa.forEach((skillsMap, idEmpresa) => {
            resultado.set(idEmpresa, Array.from(skillsMap.values()));
        });

        return resultado;
    }

    calcular(competenciasCandidato: string[], competenciasEmpresa: string[]): number {
        const setEmpresa = this.normalizar(competenciasEmpresa);
        if (setEmpresa.size === 0) return 0;

        const setCandidato = this.normalizar(competenciasCandidato);
        let emComum = 0;

        setEmpresa.forEach(skill => {
            if (setCandidato.has(skill)) {
                emComum++;
            }
        });

        return Math.round((emComum / setEmpresa.size) * 100);
    }

    obterNivel(porcentagem: number): NivelAfinidade {
        if (porcentagem >= 70) return 'alta';
        if (porcentagem >= 40) return 'media';
        return 'baixa';
    }

    private normalizar(competencias: string[]): Set<string> {
        return new Set(
            competencias
                .map(skill => skill.trim().toLowerCase())
                .filter(Boolean)
        );
    }
}
