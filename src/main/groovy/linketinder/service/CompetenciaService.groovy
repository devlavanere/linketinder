package linketinder.service

import linketinder.dao.CompetenciaDAO
import linketinder.model.Competencia

class CompetenciaService {
    private CompetenciaDAO dao

    CompetenciaService(CompetenciaDAO dao) {
        this.dao = dao
    }

    List<Competencia> listar() {
        return dao.listarTodas()
    }

    void adicionarParaCandidato(Integer idCandidato, String emailCandidato, List<String> competencias) {
        if (!competencias || competencias.isEmpty()) {
            throw new IllegalArgumentException("Informe pelo menos uma competência.")
        }

        Integer idAlvo = idCandidato
        if ((!idAlvo || idAlvo <= 0) && emailCandidato) {
            idAlvo = dao.buscarCandidatoIdPorEmail(emailCandidato.trim())
        }

        if (!idAlvo || idAlvo <= 0) {
            throw new IllegalArgumentException("Candidato não encontrado para vincular competências.")
        }

        dao.vincularAoCandidato(idAlvo, competencias)
    }
}