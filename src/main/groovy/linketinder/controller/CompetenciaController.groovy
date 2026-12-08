package linketinder.controller

import linketinder.dao.CompetenciaDAO
import linketinder.model.Competencia
import linketinder.service.CompetenciaService

class CompetenciaController {
    private CompetenciaService service

    CompetenciaController() {
        this.service = new CompetenciaService(new CompetenciaDAO())
    }

    List<Competencia> listar() {
        return service.listar()
    }

    void vincular(Integer idCandidato, String emailCandidato, List<String> competencias) {
        service.adicionarParaCandidato(idCandidato, emailCandidato, competencias)
    }
}