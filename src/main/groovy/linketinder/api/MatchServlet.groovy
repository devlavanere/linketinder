package linketinder.api

import groovy.json.JsonOutput
import linketinder.controller.MatchController

import javax.servlet.annotation.WebServlet
import javax.servlet.http.HttpServlet
import javax.servlet.http.HttpServletRequest
import javax.servlet.http.HttpServletResponse

@WebServlet(name = "MatchServlet", urlPatterns = "/api/matches")
class MatchServlet extends HttpServlet {

    private MatchController matchController

    @Override
    void init() {
        this.matchController = new MatchController()
    }

    @Override
    protected void doOptions(HttpServletRequest request, HttpServletResponse response) {
        setAccessControlHeaders(response)
        response.setStatus(HttpServletResponse.SC_NO_CONTENT)
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        setAccessControlHeaders(response)
        response.setContentType("application/json")
        response.setCharacterEncoding("UTF-8")

        try {
            String tipo = request.getParameter("tipo")
            String idStr = request.getParameter("id")

            if (!tipo || !idStr) {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST)
                response.getWriter().write(JsonOutput.toJson([erro: "Parâmetros 'tipo' e 'id' são obrigatórios."]))
                return
            }

            def matches = matchController.listarMatches(tipo, idStr as int)
            response.setStatus(HttpServletResponse.SC_OK)
            response.getWriter().write(JsonOutput.toJson(matches))
        } catch (Exception e) {
            e.printStackTrace()
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST)
            response.getWriter().write(JsonOutput.toJson([erro: e.message]))
        }
    }

    private void setAccessControlHeaders(HttpServletResponse response) {
        response.setHeader("Access-Control-Allow-Origin", "*")
        response.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS")
        response.setHeader("Access-Control-Allow-Headers", "Content-Type")
    }
}