package linketinder.controller

import linketinder.dao.CurtidaDAO
import linketinder.dao.RecrutadorDAO
import linketinder.service.MatchService

class MatchController {
    private MatchService matchService
    private CurtidaDAO curtidaDao

    MatchController() {
        this.curtidaDao = new CurtidaDAO()
        this.matchService = new MatchService(this.curtidaDao, new RecrutadorDAO())
    }

    boolean candidatoCurteVaga(int idCandidato, int idVaga) {
        return matchService.candidatoCurteVaga(idCandidato, idVaga)
    }

    boolean empresaCurteCandidato(int idEmpresa, int idCandidato) {
        return matchService.empresaCurteCandidato(idEmpresa, idCandidato)
    }

    boolean recrutadorCurteCandidato(int idRecrutador, int idCandidato) {
        return matchService.recrutadorCurteCandidato(idRecrutador, idCandidato)
    }

    List listarMatches(String tipo, int id) {
        if (tipo == "candidato") return curtidaDao.listarMatchesCandidato(id)
        if (tipo == "empresa") return curtidaDao.listarMatchesEmpresa(id)
        throw new IllegalArgumentException("Tipo de perfil inválido para listar matches.")
    }
}