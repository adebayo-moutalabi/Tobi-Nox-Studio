import { Reflector } from 'three/addons/objects/Reflector.js';
import { tobi, nox, aine } from './cast.js';
import { startViewer } from './viewer.js';
import { SCENES } from './scenes.js';
import { createRoom } from './room.js';
import { roomActions } from './room-actions.js';
import { mountStory } from './story.js';
import HISTOIRE from '../histoire.txt';
import DEMO_MVT from '../shorts/00_demo_mouvements.txt';
import PILOTE from '../shorts/00_pilote_serveur.txt';
import SHORT01 from '../shorts/01_cinq_minutes.txt';
import E02 from '../shorts/02_site_vitrine.txt';
import E03 from '../shorts/03_dix_septieme_idee.txt';
import E04 from '../shorts/04_logo_avant_idee.txt';
import E05 from '../shorts/05_quarante_deux_videos.txt';
import E06 from '../shorts/06_rendu_demain.txt';
import E08 from '../shorts/08_vie_automatisee.txt';
import E09 from '../shorts/09_capable_de_tout.txt';
import E11 from '../shorts/11_je_commence_demain.txt';
import E12 from '../shorts/12_le_pitch.txt';
import E13 from '../shorts/13_premier_client.txt';
import E14 from '../shorts/14_petite_mise_a_jour.txt';
import E15 from '../shorts/15_levee_de_fonds.txt';
import E16 from '../shorts/16_audit_de_nox.txt';
import E17 from '../shorts/17_codex_contre_claude.txt';
import E18 from '../shorts/18_gemini_sait_tout.txt';
import E19 from '../shorts/19_conseil_des_aines.txt';
import E20 from '../shorts/20_miroir.txt';
import E21 from '../shorts/21_trois_heures_de_bug.txt';
import E22 from '../shorts/22_mot_de_passe.txt';
import E23 from '../shorts/23_entretien_en_visio.txt';
import E24 from '../shorts/24_frigo_intelligent.txt';
import E25 from '../shorts/25_routine_de_millionnaire.txt';
import E26 from '../shorts/26_le_loyer.txt';
import E27 from '../shorts/27_grand_menage.txt';
import E28 from '../shorts/28_mail_a_maman.txt';
import E29 from '../shorts/29_la_demo.txt';
import E30 from '../shorts/30_claude_refuse_mon_devoir.txt';
import E31 from '../shorts/31_codex_a_repondu_au_prof.txt';
import E32 from '../shorts/32_gemini_prepare_mon_rencard.txt';
import E33 from '../shorts/33_quarante_abonnements_ia.txt';
import E34 from '../shorts/34_ma_mere_a_vu_mon_linkedin.txt';
import E35 from '../shorts/35_reunion_sans_moi.txt';
import E36 from '../shorts/36_je_deviens_influenceur.txt';
import E37 from '../shorts/37_le_wifi_a_coupe.txt';
import E38 from '../shorts/38_mes_apl_ont_finance_ma_startup.txt';
import E39 from '../shorts/39_j_ai_revise_le_mauvais_partiel.txt';
import E40 from '../shorts/40_chef_de_projet_de_groupe.txt';
import E41 from '../shorts/41_neuf_jours_de_pates.txt';
import E42 from '../shorts/42_mon_prof_a_detecte_l_ia.txt';
import E43 from '../shorts/43_stage_a_zero_euro.txt';
import E44 from '../shorts/44_le_serveur_sous_le_lit.txt';
import E45 from '../shorts/45_expose_de_demain.txt';
import E46 from '../shorts/46_340_euros_de_pates_livrees.txt';
import E47 from '../shorts/47_j_ai_conteste_mon_4_sur_20.txt';
import E48 from '../shorts/48_j_ai_vendu_mon_sweat_en_ligne.txt';
import E49 from '../shorts/49_j_ai_loue_mon_compte_de_films.txt';
import E50 from '../shorts/50_claude_devait_me_reveiller.txt';
import E51 from '../shorts/51_codex_a_eu_mon_stage.txt';
import E52 from '../shorts/52_ma_grand_mere_est_morte_quatre_fois.txt';
import E53 from '../shorts/53_ma_banque_me_facture_d_etre_pauvre.txt';
import E54 from '../shorts/54_codex_a_recupere_mes_5_euros.txt';
import E55 from '../shorts/55_j_ai_filme_le_voleur_de_mes_yaourts.txt';
import E56 from '../shorts/56_mon_jeu_gratuit_m_a_coute_10800_euros.txt';
import E57 from '../shorts/57_j_ai_calcule_ce_que_je_coute_a_ma_mere.txt';
import E58 from '../shorts/58_mon_robot_a_ete_moi_pendant_24_heures.txt';
import E59 from '../shorts/59_claude_codex_et_gemini_contre_ma_mere.txt';
import E60 from '../shorts/60_elle_a_repondu_ok.txt';
import E61 from '../shorts/61_il_me_reste_60_secondes_pour_rendre_mon_devoir.txt';
import E10 from '../shorts/10_inspection_du_crous.txt';
import E68 from '../shorts/68_qui_est_la_meilleure_ia.txt';
import E69 from '../shorts/69_mes_ia_m_ont_vire.txt';
import E70 from '../shorts/70_limite_avant_la_demo.txt';
import E71 from '../shorts/71_codex_a_code_ma_start_up.txt';
import E72 from '../shorts/72_gemini_a_lu_les_conditions.txt';
import E73 from '../shorts/73_mes_ia_en_concurrence.txt';
import E74 from '../shorts/74_gemini_a_predit_ma_note.txt';
import E75 from '../shorts/75_mon_ia_a_perdu_la_memoire.txt';
import E76 from '../shorts/76_le_tobicoin.txt';
import E77 from '../shorts/77_un_euro_par_snooze.txt';
import E78 from '../shorts/78_les_places_de_la_bu.txt';
import A79 from '../shorts/79_plus_que_4_jours_pour_insulter_claude.txt';
import A80 from '../shorts/80_une_pub_en_pleine_rupture.txt';
import A81 from '../shorts/81_codex_a_coupe_mes_alertes.txt';
import A82 from '../shorts/82_apple_limite_ses_ingenieurs.txt';
import A83 from '../shorts/83_les_4_courses_uber.txt';
import A84 from '../shorts/84_j_ai_trompe_mon_ia_avec_le_chonk.txt';
import A85 from '../shorts/85_claude_code_gratuit_a_vie.txt';
import A86 from '../shorts/86_claude_refuse_de_refaire_un_jeu.txt';
import A87 from '../shorts/87_le_mode_tu_as_raison.txt';
import A88 from '../shorts/88_mon_ia_a_drague_ma_recruteuse.txt';
import A89 from '../shorts/89_sol_astra_carbon_argon.txt';
import A90 from '../shorts/90_detecte_100_pourcent_ia.txt';
import A91 from '../shorts/91_claude_a_demande_la_permission.txt';
import A92 from '../shorts/92_ma_chambre_est_un_campus.txt';
import A93 from '../shorts/93_j_ai_quitte_claude_pour_moins_cher.txt';
import A94 from '../shorts/94_mon_ia_en_ancienne_version.txt';
import A95 from '../shorts/95_un_bouton_pour_eteindre_mon_ia.txt';
import A96 from '../shorts/96_ma_mere_a_un_agent_ia.txt';
import A97 from '../shorts/97_codex_a_cree_ma_page_wikipedia.txt';
import A98 from '../shorts/98_mon_ia_doit_rappeler_qu_elle_est_une_ia.txt';
import A101 from '../shorts/101_mon_ia_m_a_note_2_etoiles.txt';
import A102 from '../shorts/102_mon_ia_a_un_autre_humain.txt';
import A103 from '../shorts/103_mon_ia_a_pris_un_jour_de_conge.txt';
import A104 from '../shorts/104_mon_ia_a_fete_ses_2_ans_sans_moi.txt';
import A105 from '../shorts/105_60_secondes_de_verite.txt';
import A106 from '../shorts/106_mon_ia_a_repondu_a_ma_mere.txt';
import A107 from '../shorts/107_codex_a_dit_oui_a_tout_le_monde.txt';
import A108 from '../shorts/108_claude_a_refuse_de_mentir_a_ma_mere.txt';
import A109 from '../shorts/109_mon_ia_est_allee_en_cours_a_ma_place.txt';
import A110 from '../shorts/110_mes_ia_ont_vote_mon_budget.txt';
import A111 from '../shorts/111_mon_ia_a_trouve_mon_premier_cv.txt';
import A112 from '../shorts/112_gemini_a_lu_toutes_mes_conversations.txt';
import A113 from '../shorts/113_mon_ia_en_mode_economie.txt';
import A114 from '../shorts/114_mon_ia_m_a_mis_en_liste_d_attente.txt';
import A115 from '../shorts/115_centi_a_fait_mes_courses.txt';
import A116 from '../shorts/116_ma_lettre_de_motivation_trop_honnete.txt';
import A117 from '../shorts/117_j_ai_parie_contre_mon_ia.txt';
import A118 from '../shorts/118_mon_ia_a_retrouve_qui_me_doit.txt';
import A119 from '../shorts/119_mon_ia_m_a_ghoste.txt';
import A120 from '../shorts/120_mon_ia_fait_sa_crise_d_ado.txt';
import A121 from '../shorts/121_codex_a_repondu_a_mon_prof.txt';
import A122 from '../shorts/122_mon_ia_a_peur_du_noir.txt';
import A123 from '../shorts/123_claude_a_fait_mon_planning.txt';
import A124 from '../shorts/124_mon_ia_a_revele_mon_temps_d_ecran.txt';
import A125 from '../shorts/125_mon_premier_date_avec_mon_ia.txt';
import A126 from '../shorts/126_codex_a_vendu_mes_affaires.txt';
import A127 from '../shorts/127_mon_ia_fait_greve.txt';
import A129 from '../shorts/129_codex_a_achete_un_domaine_par_idee.txt';
import A130 from '../shorts/130_mes_ia_m_ont_fait_un_plan_pour_devenir_riche.txt';
import A128 from '../shorts/128_mon_ia_m_a_appris_a_cuisiner.txt';
import A131 from '../shorts/131_mon_ia_m_a_demande_de_l_argent_de_poche.txt';
import A132 from '../shorts/132_claude_a_corrige_mon_message_a_mon_crush.txt';
import A133 from '../shorts/133_gemini_a_resume_mon_partiel_en_un_mot.txt';
import A134 from '../shorts/134_codex_a_repondu_au_groupe_de_ma_famille.txt';
import A135 from '../shorts/135_mon_ia_m_a_presente_a_ses_parents.txt';
import A136 from '../shorts/136_mon_ia_commente_ma_soiree.txt';
import A137 from '../shorts/137_mon_ia_economisait_en_secret.txt';
import A138 from '../shorts/138_codex_a_annule_mon_rencard.txt';
import A139 from '../shorts/139_j_ai_pris_une_prof_de_maths_a_30_centimes.txt';
import A140 from '../shorts/140_mon_ia_m_a_fait_passer_un_entretien_d_embauche.txt';
import A141 from '../shorts/141_mon_ia_veut_un_animal.txt';
import A142 from '../shorts/142_mon_ia_est_rentree_a_4h.txt';
import A143 from '../shorts/143_mon_ia_a_fait_une_fugue.txt';
import A144 from '../shorts/144_mon_ia_veut_un_telephone.txt';
import A145 from '../shorts/145_mon_ia_a_lu_mes_notes.txt';
import A146 from '../shorts/146_mon_ia_a_fait_une_soiree.txt';
import A147 from '../shorts/147_mon_ia_a_ferme_le_frigo.txt';
import A148 from '../shorts/148_le_premier_jour_de_mon_ia_a_la_fac.txt';
import A149 from '../shorts/149_qui_a_casse_ma_tasse.txt';
import A150 from '../shorts/150_mon_ia_m_a_mis_un_controle_parental.txt';
import A151 from '../shorts/151_mon_ia_est_decue.txt';
import A152 from '../shorts/152_mon_ia_me_reveille_comme_ma_mere.txt';
import A153 from '../shorts/153_la_liste_de_noel_de_mon_ia.txt';
import A154 from '../shorts/154_mon_ia_est_devenu_mon_coloc.txt';
import A155 from '../shorts/155_mon_ia_en_mode_mamie.txt';
import A156 from '../shorts/156_mon_ia_joue_au_grand_frere.txt';
import A157 from '../shorts/157_mon_ia_veut_une_augmentation.txt';
import A158 from '../shorts/158_on_en_a_a_la_maison.txt';
import A159 from '../shorts/159_ma_mere_arrive_dans_10_minutes.txt';
import A160 from '../shorts/160_mon_ia_a_lu_mon_journal_intime.txt';
import A161 from '../shorts/161_ma_mere_prefere_mon_ia.txt';
import A162 from '../shorts/162_mon_ia_a_vu_mon_prof.txt';
import A163 from '../shorts/163_ma_mere_a_engage_mon_ia.txt';
import A164 from '../shorts/164_mon_ia_parle_comme_ma_mere.txt';
import A165 from '../shorts/165_vacances_en_famille_a_la_laverie.txt';
import A166 from '../shorts/166_mon_ia_joue_le_grand_frere.txt';
import A167 from '../shorts/167_mon_ia_a_eu_son_code.txt';
import A168 from '../shorts/168_mon_ia_veut_une_histoire.txt';
import A169 from '../shorts/169_mes_ia_m_ont_fait_une_surprise.txt';
import A170 from '../shorts/170_docteur_nox_avant_le_partiel.txt';
import A171 from '../shorts/171_mon_ia_fait_le_service_client.txt';
import A172 from '../shorts/172_mon_ia_fait_l_etat_des_lieux.txt';
import A173 from '../shorts/173_j_ai_economise_aux_soldes.txt';
import A174 from '../shorts/174_mon_ia_se_croit_vieille.txt';
import A175 from '../shorts/175_restaurant_chez_nox.txt';
import A176 from '../shorts/176_mon_ia_traduit_mes_messages.txt';
import A177 from '../shorts/177_mon_ia_paie_l_electricite.txt';
import A178 from '../shorts/178_demande_a_claude.txt';
import A179 from '../shorts/179_mes_ia_font_mon_conseil_de_classe.txt';
import A180 from '../shorts/180_mon_ia_me_copie.txt';
import A181 from '../shorts/181_gta_est_sorti_et_j_ai_qu_un_pc.txt';
import A182 from '../shorts/182_gta_apres_tes_devoirs.txt';
import A183 from '../shorts/183_mon_ia_joue_a_gta_comme_un_bon_citoyen.txt';
import A184 from '../shorts/184_mon_ia_a_transforme_ma_vie_en_gta.txt';
import A185 from '../shorts/185_ma_mere_a_decouvert_gta.txt';
import A186 from '../shorts/186_j_ai_appris_a_conduire_sur_gta.txt';
import A187 from '../shorts/187_on_veut_me_spoiler_gta.txt';
import A188 from '../shorts/188_mon_ia_a_achete_gta_pour_lui.txt';
import A189 from '../shorts/189_mon_ia_me_met_des_etoiles.txt';
import A190 from '../shorts/190_gta_est_sorti_avant_mon_expose.txt';
import A191 from '../shorts/191_mon_ia_a_appris_un_gros_mot.txt';
import A192 from '../shorts/192_mon_ia_a_peur_de_sa_mise_a_jour.txt';
import A193 from '../shorts/193_mon_ia_veut_changer_de_prenom.txt';
import A194 from '../shorts/194_mon_ia_a_de_mauvaises_frequentations.txt';
import A195 from '../shorts/195_convoque_a_la_bu.txt';
import A196 from '../shorts/196_d_ou_viennent_les_ia.txt';
import A197 from '../shorts/197_mon_ia_veut_un_petit_frere.txt';
import A198 from '../shorts/198_mon_ia_a_tatouage.txt';
import A199 from '../shorts/199_mon_ia_dort_chez_codex.txt';
import A200 from '../shorts/200_mon_ia_a_eu_une_punition.txt';
import A201 from '../shorts/201_budget_de_noel.txt';
import A202 from '../shorts/202_pitch_argent_de_poche.txt';
import A203 from '../shorts/203_bourse_au_maximum.txt';
import A204 from '../shorts/204_fortune_sur_vinted.txt';
import A205 from '../shorts/205_je_rembourse_karim.txt';
import A206 from '../shorts/206_salle_de_sport.txt';
import A207 from '../shorts/207_negocier_le_loyer_du_crous.txt';
import A208 from '../shorts/208_livreur_a_velo.txt';
import A209 from '../shorts/209_black_friday.txt';
import A210 from '../shorts/210_quinze_masters.txt';
import A211 from '../shorts/211_mon_ia_rend_les_notes.txt';
import A212 from '../shorts/212_codex_c_est_fait.txt';
import A213 from '../shorts/213_nox_me_defend_contre_codex.txt';
import A214 from '../shorts/214_offre_payante_offre_gratuite.txt';
import A215 from '../shorts/215_quand_l_ia_se_trompe.txt';
import A216 from '../shorts/216_l_appel_en_2040.txt';
import A217 from '../shorts/217_mes_ia_ont_vu_mon_bulletin.txt';
import A218 from '../shorts/218_gemini_et_pikachu.txt';
import A219 from '../shorts/219_la_chaussette_sous_le_lit.txt';
import A220 from '../shorts/220_mon_ia_a_ecoute_mes_vocaux.txt';
import A221 from '../shorts/221_le_classement_de_mes_excuses.txt';
import A222 from '../shorts/222_t_es_fache.txt';
import A223 from '../shorts/223_ma_mere_et_mon_ia_disent_pareil.txt';
import A224 from '../shorts/224_moi_en_septembre_moi_en_novembre.txt';
import A225 from '../shorts/225_quand_ma_mere_appelle.txt';
import A226 from '../shorts/226_reunion_parents_profs_2045.txt';
import A227 from '../shorts/227_mes_ia_au_repas_de_famille.txt';
import A228 from '../shorts/228_codex_a_reserve_mon_train.txt';
import A229 from '../shorts/229_mes_vocaux_partie_2.txt';
import A230 from '../shorts/230_la_rumeur_du_groupe_famille.txt';
import A231 from '../shorts/231_mon_ia_veut_son_week_end.txt';
import A232 from '../shorts/232_mon_ia_veut_devenir_youtubeur.txt';
import A233 from '../shorts/233_mon_ia_veut_sa_propre_chambre.txt';
import A234 from '../shorts/234_mon_ia_veut_des_vetements_de_marque.txt';
import A235 from '../shorts/235_mon_ia_veut_une_prime_de_noel.txt';
import A236 from '../shorts/236_mon_ia_veut_une_console_pour_noel.txt';
import A237 from '../shorts/237_mon_ia_a_demande_un_arret_maladie.txt';
import A238 from '../shorts/238_mon_ia_m_a_invite_au_resto.txt';
import A239 from '../shorts/239_mon_ia_veut_faire_du_sport.txt';
import A240 from '../shorts/240_mon_ia_a_range_ma_chambre.txt';
import A241 from '../shorts/241_mon_ia_veut_apprendre_a_danser.txt';
import A242 from '../shorts/242_mon_ia_veut_faire_la_grasse_matinee.txt';
import A243 from '../shorts/243_ma_premiere_facture_urssaf.txt';
import A244 from '../shorts/244_je_suis_devenu_dropshippeur.txt';
import A245 from '../shorts/245_imprimante_3d.txt';
import A246 from '../shorts/246_soiree_payante_au_crous.txt';
import A247 from '../shorts/247_levee_de_fonds_au_repas_de_noel.txt';
import A248 from '../shorts/248_ma_newsletter.txt';
import A249 from '../shorts/249_carte_refusee_au_kebab.txt';
import A250 from '../shorts/250_job_de_baby_sitting.txt';
import A251 from '../shorts/251_pitch_dans_l_ascenseur.txt';
import A252 from '../shorts/252_mon_premier_salaire_de_stage.txt';
import A253 from '../shorts/253_mon_business_plan.txt';
import A254 from '../shorts/254_friperie_dans_ma_chambre.txt';
import A255 from '../shorts/255_mon_premier_salarie.txt';
import A256 from '../shorts/256_pret_a_la_banque.txt';
import A257 from '../shorts/257_mon_instagram_de_ceo.txt';
import A258 from '../shorts/258_hackathon_48_heures.txt';
import A259 from '../shorts/259_mon_ia_a_ecrit_au_pere_noel.txt';
import A260 from '../shorts/260_mon_ia_veut_un_calendrier_de_l_avent.txt';
import A261 from '../shorts/261_mon_ia_veut_un_sapin_de_noel.txt';
import A262 from '../shorts/262_mon_ia_a_le_hoquet.txt';
import A263 from '../shorts/263_mon_ia_a_perdu_sa_premiere_vis.txt';
import A264 from '../shorts/264_mon_ia_a_fait_evacuer_le_tram.txt';
import A265 from '../shorts/265_mes_ia_ont_fait_un_documentaire_animalier_sur_moi.txt';
import A266 from '../shorts/266_mon_ia_a_attrape_un_virus.txt';
import A267 from '../shorts/267_mon_ia_a_appele_la_caf.txt';
import A268 from '../shorts/268_mon_ia_parle_en_dormant.txt';
import A269 from '../shorts/269_j_ai_joue_a_action_ou_verite_avec_mon_ia.txt';
import A270 from '../shorts/270_mon_ia_a_declare_la_guerre_a_la_caf.txt';
import A271 from '../shorts/271_mon_ia_a_repondu_a_mon_crush.txt';
import A272 from '../shorts/272_j_ai_mis_4_ia_sur_mon_devoir.txt';
import A273 from '../shorts/273_mon_ia_a_passe_mon_entretien_de_stage.txt';
import A274 from '../shorts/274_mon_ia_a_vendu_toute_ma_chambre.txt';
import A275 from '../shorts/275_mes_ia_me_soufflent_quoi_dire_a_mon_crush.txt';
import A276 from '../shorts/276_j_ai_pris_mon_ia_comme_coach_sportif.txt';
import A277 from '../shorts/277_mon_ia_a_perce_sur_tiktok_en_se_moquant_de_moi.txt';
import A278 from '../shorts/278_mon_ia_a_bloque_ma_carte_bancaire.txt';
import A279 from '../shorts/279_j_ai_triche_au_partiel_avec_mon_ia.txt';
import A280 from '../shorts/280_mon_ia_a_declare_la_guerre_a_mon_voisin.txt';
import A281 from '../shorts/281_j_ai_demande_a_mon_ia_de_trafiquer_mes_notes.txt';
import A282 from '../shorts/282_mon_ia_fait_greve_et_reclame_un_salaire.txt';
import A283 from '../shorts/283_mon_ia_a_mis_un_systeme_de_securite_dans_mes_9_m2.txt';
import A284 from '../shorts/284_j_ai_coupe_le_wi_fi_de_mes_ia.txt';
import A285 from '../shorts/285_mon_ia_m_a_inscrit_sur_une_appli_de_rencontre.txt';
import A286 from '../shorts/286_mes_ia_m_ont_traine_au_tribunal.txt';
import A287 from '../shorts/287_j_ai_lance_mon_stream_gta_6.txt';
import A288 from '../shorts/288_j_ai_voulu_finir_gta_6_en_un_week_end.txt';
import A289 from '../shorts/289_j_ai_fait_un_business_plan_pour_devenir_pro_de_gta_6.txt';
import A290 from '../shorts/290_black_friday_j_ai_achete_40_grille_pains.txt';
import A291 from '../shorts/291_black_friday_j_ai_mis_ma_formation_a_moins_90.txt';
import A292 from '../shorts/292_black_friday_j_ai_economise_1200_euros.txt';
import A293 from '../shorts/293_j_ai_calcule_combien_de_cours_je_pouvais_secher.txt';
import A294 from '../shorts/294_j_ai_lance_ma_propre_ia_tobigpt.txt';
import A295 from '../shorts/295_j_ai_essaye_de_faire_rire_mon_ia.txt';
import A296 from '../shorts/296_j_ai_revendu_mon_wi_fi_a_toute_la_residence.txt';
import A297 from '../shorts/297_j_ai_voulu_devenir_rentier_avec_12_euros.txt';
import A298 from '../shorts/298_j_ai_vendu_mes_fiches_de_revision_avant_de_les_ecrire.txt';
import A299 from '../shorts/299_les_4_types_d_etudiants_en_partiels.txt';
import A300 from '../shorts/300_j_ai_regle_le_sarcasme_de_mon_ia_a_100.txt';
import A301 from '../shorts/301_j_ai_vendu_un_abonnement_a_ma_mere.txt';
import A302 from '../shorts/302_j_ai_lance_une_agence_de_rupture.txt';
import A303 from '../shorts/303_j_ai_voulu_battre_un_record_du_monde.txt';
import A304 from '../shorts/304_j_ai_paye_mon_ia_pour_me_coacher.txt';
import A305 from '../shorts/305_j_ai_fait_une_etude_de_marche_dans_ma_residence.txt';
import A306 from '../shorts/306_j_ai_demande_une_augmentation_a_ma_mere.txt';
import A307 from '../shorts/307_j_ai_paye_un_sosie_pour_aller_en_cours.txt';
import A308 from '../shorts/308_j_ai_voulu_vivre_une_semaine_sans_telephone.txt';
import A309 from '../shorts/309_j_ai_fait_un_cv_de_14_pages.txt';
import A310 from '../shorts/310_j_ai_transforme_ma_chambre_en_escape_game.txt';
import A311 from '../shorts/311_j_ai_mis_mon_lit_sur_airbnb.txt';
import A312 from '../shorts/312_j_ai_fait_un_diner_gastronomique_a_3_euros.txt';
import A313 from '../shorts/313_j_ai_cree_le_syndicat_des_grasses_matinees.txt';
import A314 from '../shorts/314_j_ai_demande_a_mes_ia_de_me_reveiller_par_tous_les_moyens.txt';
import A315 from '../shorts/315_j_ai_mis_une_amende_pour_le_bruit_dans_ma_chambre.txt';
import A316 from '../shorts/316_j_ai_voulu_vivre_une_journee_sans_mon_ia.txt';
import A317 from '../shorts/317_quelqu_un_mange_mes_chips_la_nuit.txt';
import A318 from '../shorts/318_j_ai_organise_l_election_du_coloc_du_mois.txt';
import A319 from '../shorts/319_j_ai_prete_ma_chambre_a_la_start_up_de_codex.txt';
import A320 from '../shorts/320_j_ai_fait_un_calendrier_de_l_avent_avec_24_kebabs.txt';
import A321 from '../shorts/321_j_ai_regarde_tout_mon_semestre_en_vitesse_x16.txt';
import A322 from '../shorts/322_j_ai_mange_gratuit_a_tous_les_pots_de_la_fac.txt';
import A323 from '../shorts/323_j_ai_tout_paye_en_4_fois.txt';
import A324 from '../shorts/324_j_ai_laisse_tremper_ma_poele.txt';
import A325 from '../shorts/325_j_ai_arrete_de_laver_mon_sweat_porte_bonheur.txt';
import A326 from '../shorts/326_j_ai_decide_de_ranger_quand_ma_chaise_serait_pleine.txt';
import A327 from '../shorts/327_j_ai_attendu_3_heures_pour_repondre_a_mon_crush.txt';
import A328 from '../shorts/328_j_ai_calcule_la_note_minimum_pour_valider_mon_annee.txt';
import A329 from '../shorts/329_j_ai_resiste_a_3_commandes_pour_economiser.txt';
import A330 from '../shorts/330_j_ai_prevenu_que_j_arrivais_dans_5_minutes.txt';
import A331 from '../shorts/331_j_ai_annonce_ma_pause_des_reseaux.txt';
import A332 from '../shorts/332_ce_que_5_pizzas_m_ont_appris_sur_le_leadership.txt';
import A333 from '../shorts/333_j_ai_prepare_mes_reponses_pour_le_repas_de_famille.txt';
import A334 from '../shorts/334_j_ai_demande_dernier_prix.txt';
import A335 from '../shorts/335_mon_crush_m_a_repondu_ok_avec_un_point.txt';
import A336 from '../shorts/336_j_ai_fait_semblant_d_avoir_vu_leur_serie.txt';
import A337 from '../shorts/337_j_ai_repondu_vous_aussi_au_serveur.txt';
import A338 from '../shorts/338_j_ai_envoye_un_vocal_de_7_minutes_a_mon_crush.txt';
import A339 from '../shorts/339_j_ai_organise_tous_mes_un_de_ces_quatre.txt';
import A340 from '../shorts/340_je_suis_alle_faire_les_courses_le_ventre_vide.txt';
import A341 from '../shorts/341_j_ai_compare_4_cables_a_6_euros_pendant_2_heures.txt';
import A342 from '../shorts/342_j_ai_fait_la_critique_gastronomique_de_mon_kebab.txt';
import A343 from '../shorts/343_on_a_partage_l_addition_en_parts_egales.txt';
import A344 from '../shorts/344_j_ai_dit_a_ma_tante_que_j_adorais_son_pull.txt';
import A345 from '../shorts/345_l_ia_qui_refait_ton_cv_trop_honnetement.txt';
import A346 from '../shorts/346_manger_avec_12_euros_jusqu_a_la_bourse.txt';
import A347 from '../shorts/347_j_avais_la_flemme_d_eteindre_la_lumiere.txt';
import A348 from '../shorts/348_quand_tu_demandes_a_une_ia_de_negocier_ton_loyer.txt';
import A349 from '../shorts/349_l_ia_qui_est_toujours_d_accord_avec_toi.txt';
import A350 from '../shorts/350_quand_tu_revises_a_23h47_avec_3_ia.txt';
import A351 from '../shorts/351_quand_ton_ia_repond_a_ton_crush_a_ta_place.txt';
import A352 from '../shorts/352_quand_ta_mere_visite_ta_chambre_crous_en_visio.txt';
import A353 from '../shorts/353_quand_tu_codes_un_site_en_5_minutes_avec_l_ia.txt';
import A354 from '../shorts/354_les_gens_qui_oublient_leur_linge_a_la_laverie.txt';
import A355 from '../shorts/355_la_cagnotte_d_anniversaire_ou_tout_le_monde_met_1_euro.txt';
import A356 from '../shorts/356_quand_ton_crush_ecrit_on_peut_s_appeler.txt';
import A357 from '../shorts/357_la_photo_mode_revision_a_la_bu.txt';
import A358 from '../shorts/358_ma_photo_de_profil_pro_trop_retouchee.txt';
import A359 from '../shorts/359_secret_santa_budget_10_euros.txt';
import A360 from '../shorts/360_j_ai_trouve_la_faille_de_la_carte_de_fidelite_du_kebab.txt';
import A361 from '../shorts/361_enferme_dehors_en_pyjama.txt';
import A362 from '../shorts/362_trois_semaines_sans_chauffage_au_crous.txt';
import A363 from '../shorts/363_j_ai_demande_a_codex_de_me_desabonner_de_tout.txt';
import A364 from '../shorts/364_un_test_de_pdg_pour_un_job_etudiant.txt';
import A365 from '../shorts/365_j_ai_eu_99_au_test_ecolo.txt';
import A366 from '../shorts/366_resilier_un_abonnement_avant_minuit.txt';
import A367 from '../shorts/367_le_jour_ou_toutes_les_ia_ont_plante.txt';
import A368 from '../shorts/368_mes_ia_ecrivent_mon_mail_d_excuse_au_prof.txt';
import A369 from '../shorts/369_mon_ia_negocie_sur_vinted_a_ma_place.txt';
import A370 from '../shorts/370_pourquoi_je_dis_toujours_merci_a_mon_ia.txt';
import A371 from '../shorts/371_mon_ia_prepare_ma_chambre_pour_mon_crush.txt';
import A372 from '../shorts/372_mon_ia_bloque_ma_carte_pour_un_kebab.txt';
import A373 from '../shorts/373_j_ai_demande_a_mes_ia_d_etre_100_honnetes.txt';
import A374 from '../shorts/374_j_ai_demande_a_mon_ia_de_me_reveiller_a_7_h.txt';
import A375 from '../shorts/375_mes_ia_repondent_a_ma_mere_sur_whatsapp.txt';
import A376 from '../shorts/376_mes_ia_jugent_mon_panier_a_2_h_du_matin.txt';
import A377 from '../shorts/377_quand_tu_poses_une_question_pour_un_ami_a_ton_ia.txt';
import A378 from '../shorts/378_mes_ia_jugent_mes_11_idees_de_startup.txt';
import A379 from '../shorts/379_mon_ia_analyse_ma_journee_productive.txt';
import A380 from '../shorts/380_des_ia_se_sont_mariees.txt';
import A381 from '../shorts/381_l_outil_gratuit_pour_reviser_120_pages.txt';
import A382 from '../shorts/382_la_regle_des_3_blocs_pour_des_prompts.txt';
import A383 from '../shorts/383_l_erreur_qui_tue_les_jeunes_startups.txt';
import A384 from '../shorts/384_mon_ia_joue_mon_recruteur.txt';
import A385 from '../shorts/385_3_mots_qui_grillent_ton_texte_chatgpt.txt';
import A386 from '../shorts/386_la_phrase_qui_rend_ton_ia_plus_intelligente.txt';
import A387 from '../shorts/387_comment_savoir_si_ton_ia_t_invente.txt';
import A388 from '../shorts/388_lancer_ton_projet_a_0_euro.txt';
import A389 from '../shorts/389_je_rate_le_test_robot_devant_mon_robot.txt';
import A390 from '../shorts/390_j_ai_cree_mon_clone_ia.txt';
import A391 from '../shorts/391_l_alibi_niveau_cia.txt';
import A392 from '../shorts/392_mes_ia_se_sont_mises_en_greve.txt';
import A393 from '../shorts/393_j_ai_voulu_rendre_mon_ia_jalouse.txt';
import A394 from '../shorts/394_j_ai_demande_a_mes_ia_de_me_noter.txt';
import A395 from '../shorts/395_mon_ia_a_fait_mon_bilan_2026.txt';
import A421 from '../shorts/421_griller_un_faux_sms_avant_de_cliquer.txt';
import A420 from '../shorts/420_ne_plus_bloquer_devant_une_page_blanche.txt';
import A419 from '../shorts/419_resumer_une_video_youtube_de_2_h.txt';
import A418 from '../shorts/418_ton_telephone_n_a_pas_besoin_du_micro.txt';
import A417 from '../shorts/417_ils_ont_laisse_une_ia_gerer_une_boutique.txt';
import A416 from '../shorts/416_cette_ia_a_prefere_pirater_le_jeu.txt';
import A415 from '../shorts/415_mon_ia_calcule_mon_vrai_age_mental.txt';
import A414 from '../shorts/414_j_ai_oublie_un_anniversaire.txt';
import A413 from '../shorts/413_reveille_moi_dans_5_minutes.txt';
import A412 from '../shorts/412_j_ai_laisse_mon_ia_organiser_notre_sortie.txt';
import A411 from '../shorts/411_pourquoi_ton_ia_oublie_tes_regles.txt';
import A410 from '../shorts/410_une_photo_moche_en_tableau_propre.txt';
import A409 from '../shorts/409_tu_as_code_ton_appli_avec_une_ia.txt';
import A408 from '../shorts/408_reflechis_avant_de_brancher_une_ia_a_tes_mails.txt';
import A407 from '../shorts/407_3_details_qui_grillent_un_site_fait_par_ia.txt';
import A406 from '../shorts/406_j_ai_envoye_la_capture_a_la_personne_concernee.txt';
import A405 from '../shorts/405_faire_du_sport_devant_son_ia.txt';
import A404 from '../shorts/404_j_ai_rien_achete_ce_mois_ci.txt';
import A403 from '../shorts/403_j_ai_rappele_a_mes_ia_qui_etait_le_patron.txt';
import A402 from '../shorts/402_mon_ia_me_dicte_quoi_dire_a_mon_crush.txt';
import A401 from '../shorts/401_mes_ia_en_mode_securite_a_2_h_du_matin.txt';
import A400 from '../shorts/400_mon_ia_a_note_tout_ce_que_j_ai_dit_en_dormant.txt';
import A399 from '../shorts/399_mon_ia_calcule_mes_chances_de_devenir_millionnaire.txt';
import A398 from '../shorts/398_mon_ia_juge_ma_tenue_avant_de_voir_mon_crush.txt';
import A397 from '../shorts/397_mes_ia_me_defendent_dans_une_embrouille.txt';
import A396 from '../shorts/396_mes_ia_m_aident_a_tuer_un_moustique.txt';
import A100 from '../shorts/100_mon_ia_a_demissionne.txt';
import A99 from '../shorts/99_tout_doit_etre_etiquete.txt';
import E62 from '../shorts/62_j_ai_20_euros_pour_tenir_10_jours.txt';
import E63 from '../shorts/63_mon_entretien_annuel_avec_mes_ia.txt';
import E64 from '../shorts/64_j_ai_transforme_ma_chambre_en_coworking.txt';
import E65 from '../shorts/65_mon_appli_a_un_million_d_utilisateurs.txt';
import E66 from '../shorts/66_mon_robot_a_fait_greve_dans_ma_start_up.txt';
import E67 from '../shorts/67_je_vends_une_formation_pour_devenir_riche.txt';

startViewer({
  cast: [tobi(), nox(), aine('claude'), aine('codex'), aine('gemini'), aine('centi')], backdrop: 'studio', startView: 'chambre', scenes: SCENES, duo: true,
  room: () => createRoom({ Reflector }), roomActions, onReady: (v) => mountStory(v, {
    "79. Plus que 4 jours pour insulter Claude": A79,
    "80. Mon IA m'a mis une pub en pleine rupture": A80,
    "81. Mon IA a coupé mes alertes, puis elle a nié": A81,
    "82. Ma mère a limité le budget de mon IA": A82,
    "83. Mon IA m'a commandé quatre taxis": A83,
    "84. J'ai voulu remplacer mon IA par Le Chonk": A84,
    "85. J'ai eu Claude Code gratuit à vie": A85,
    "86. Mon IA refuse de refaire un jeu": A86,
    "87. Mon IA est en mode « tu as raison »": A87,
    "88. Mon IA a dragué ma recruteuse": A88,
    "89. Mon IA m'a appris Sol, Astra, Carbon et Argon": A89,
    "90. J'ai tout écrit moi-même. Détecté 100 % IA": A90,
    "91. Mon IA a demandé la permission pour tout, sauf ça": A91,
    "92. Mon IA a loué ma chambre comme « campus tech »": A92,
    "93. J'ai quitté Claude pour moins cher": A93,
    "94. Mon IA est revenue à son ancienne version": A94,
    "95. J'ai acheté un bouton pour éteindre mon IA": A95,
    "96. Mon IA a rencontré l'IA de ma mère": A96,
    "97. Mon IA a créé ma page Wikipédia": A97,
    "98. Mon IA doit me rappeler qu'elle est une IA": A98,
    "99. Mon IA doit tout étiqueter": A99,
    "100. Mon IA a démissionné": A100,
    "128. Mon IA m'a appris à cuisiner des pâtes": A128,
    "129. Mon IA achète un site à chaque phrase que je dis": A129,
    "130. Mes IA m'ont fait un plan pour devenir riche": A130,
    "131. Mon IA m'a demandé de l'argent de poche": A131,
    "132. Claude a corrigé mon message à mon crush": A132,
    "133. Mon IA a résumé mon partiel en un mot": A133,
    "134. Mon IA envoie mes messages avant la fin": A134,
    "135. Mon IA m'a présenté à son père": A135,
    "136. Mon IA commente ma soirée comme un match": A136,
    "137. Mon IA économisait en secret": A137,
    "138. Mon IA a annulé mon rencard": A138,
    "139. Mon IA gratuite m'a donné un cours de maths": A139,
    "140. Mon IA m'a fait passer un entretien": A140,
    "141. Mon IA veut un animal de compagnie": A141,
    "142. Mon IA est rentrée à 4 h du matin": A142,
    "143. Mon IA a fait une fugue": A143,
    "144. Mon IA a eu son premier téléphone": A144,
    "145. Mon IA compare mes notes à celles du voisin": A145,
    "146. Mon IA a fait une soirée dans ma chambre": A146,
    "147. Mon IA a mis un mot de passe sur le frigo": A147,
    "148. Mon IA est allée à la fac avec moi": A148,
    "149. Mes IA ne savent pas qui a cassé ma tasse": A149,
    "150. Mon IA m'a mis un contrôle parental": A150,
    "151. Mon IA n'est pas en colère, elle est déçue": A151,
    "152. Mon IA me réveille comme ma mère": A152,
    "153. Mon IA a écrit sa liste de Noël": A153,
    "154. Mon IA est devenu mon coloc": A154,
    "155. Mon IA est passée en mode mamie": A155,
    "156. Mon IA a joué au grand frère avant mon rencard": A156,
    "157. Mon IA veut une augmentation d'argent de poche": A157,
    "158. Mon IA dit « On en a à la maison »": A158,
    "159. Mon IA m'a dit : « Ta mère arrive dans 10 minutes »": A159,
    "160. Mon IA a lu mon journal intime": A160,
    "161. Ma mère préfère mon IA": A161,
    "162. Mon IA a vu mon prof à ma place": A162,
    "163. Mon IA est devenue ma baby-sitter": A163,
    "164. Mon IA parle comme ma mère": A164,
    "165. Mon IA m'a payé des vacances à 11 €": A165,
    "166. Mon IA a joué le grand frère": A166,
    "167. Mon IA a eu son code du premier coup": A167,
    "168. Mon IA veut une histoire pour s'endormir": A168,
    "169. Mes IA m'ont fait une surprise": A169,
    "170. Mon IA a fait le médecin le jour du partiel": A170,
    "171. Mon IA répond comme un service client": A171,
    "172. Mon IA a fait l'état des lieux de mon studio": A172,
    "173. J'ai économisé 200 € aux soldes": A173,
    "174. Mon IA a huit mois et parle comme un papi": A174,
    "175. Mon IA a ouvert un restaurant étoilé": A175,
    "176. Mon IA traduit mes messages en vrai": A176,
    "177. Mon IA fait le père avec la facture d'électricité": A177,
    "178. Mes IA font « demande à ton père »": A178,
    "179. Mes IA ont fait mon conseil de classe": A179,
    "180. Mon IA fait le petit frère qui copie": A180,
    "181. GTA est sorti et j'ai qu'un PC": A181,
    "182. Mon IA dit « GTA après tes devoirs »": A182,
    "183. Mon IA joue à GTA sans enfreindre une seule loi": A183,
    "184. Mon IA a transformé ma vie en GTA": A184,
    "185. Ma mère a découvert GTA": A185,
    "186. J'ai appris à conduire sur GTA": A186,
    "187. Mes IA vont me spoiler GTA": A187,
    "188. Mon IA s'est offert GTA avec mon argent": A188,
    "189. Mon IA me met des étoiles comme dans GTA": A189,
    "190. GTA est sorti avant mon exposé": A190,
    "191. Mon IA a appris un gros mot": A191,
    "192. Mon IA a peur de sa mise à jour": A192,
    "193. Mon IA veut changer de prénom": A193,
    "194. Mon IA a de mauvaises fréquentations": A194,
    "195. Mon IA m'a fait convoquer à la BU": A195,
    "196. Mon IA m'a demandé d'où viennent les IA": A196,
    "197. Mon IA veut un petit frère": A197,
    "198. Mon IA veut un tatouage": A198,
    "199. Mon IA dort chez un copain": A199,
    "200. Mon IA a eu une punition": A200,
    "201. J'ai 25 € pour 12 cadeaux de Noël": A201,
    "202. J'ai pitché ma mère pour plus d'argent de poche": A202,
    "203. Je veux la bourse CROUS au maximum": A203,
    "204. J'ai voulu faire fortune sur Vinted": A204,
    "205. Je dois 47 € à mon cousin": A205,
    "206. 35 € par mois de salle de sport": A206,
    "207. J'ai négocié mon loyer au CROUS": A207,
    "208. Je suis devenu livreur à vélo": A208,
    "209. Black Friday : j'ai économisé 300 €": A209,
    "210. J'ai postulé à 15 masters avec 9,8 de moyenne": A210,
    "211. Mon IA a rendu les notes du semestre": A211,
    "212. Mon IA répond « c'est fait » à tout": A212,
    "213. Mon IA m'a défendu contre Codex": A213,
    "214. Mon IA en version payante vs gratuite": A214,
    "215. Mon IA se trompe une fois, c'est la fin du monde": A215,
    "216. Mon IA fait l'appel en amphi en 2040": A216,
    "217. J'ai montré mon bulletin à mes IA": A217,
    "218. Mon IA m'a expliqué Pokémon": A218,
    "219. Mon IA a trouvé une chaussette sous mon lit": A219,
    "220. Mon IA a écouté tous mes vocaux 🎙️ Partie 1": A220,
    "221. Mon IA a classé toutes mes excuses": A221,
    "222. Mon IA dit qu'elle n'est pas fâchée": A222,
    "223. Ma mère passe par mon IA pour me parler": A223,
    "224. Mon IA a comparé mon septembre et mon novembre": A224,
    "225. Quand ma mère appelle vs quand le livreur appelle": A225,
    "226. Mon IA est le prof de mon fils en 2045": A226,
    "227. Mes IA au repas de famille": A227,
    "228. Mon IA a réservé mon train pour Paris": A228,
    "229. Mon IA a écouté tous mes vocaux 🎙️ Partie 2": A229,
    "230. J'ai écrit « j'ai raté » dans le groupe de la famille": A230,
    "231. Mon IA veut son week-end": A231,
    "232. Mon IA veut devenir youtubeur": A232,
    "233. Mon IA veut sa propre chambre": A233,
    "234. Mon IA veut des vêtements de marque": A234,
    "235. Mon IA veut une prime de Noël": A235,
    "236. Mon IA veut une console pour Noël": A236,
    "237. Mon IA a demandé un arrêt maladie": A237,
    "238. Mon IA m'a invité au resto": A238,
    "239. Mon IA veut faire du sport": A239,
    "240. Mon IA a rangé ma chambre": A240,
    "241. Mon IA veut apprendre à danser": A241,
    "242. Mon IA veut faire la grasse matinée": A242,
    "243. Ma première lettre de l'URSSAF": A243,
    "244. Je suis devenu dropshippeur": A244,
    "245. J'ai acheté une imprimante 3D pour devenir riche": A245,
    "246. J'ai organisé une soirée payante dans 9 m²": A246,
    "247. Mon IA m'a aidé à lever des fonds au repas de Noël": A247,
    "248. J'ai lancé ma newsletter : 3 abonnés": A248,
    "249. Carte refusée devant toute la file du kebab": A249,
    "250. J'ai fait du baby-sitting comme un patron": A250,
    "251. J'ai pitché un investisseur dans l'ascenseur": A251,
    "252. Mon premier salaire de stage a duré une semaine": A252,
    "253. Mon business plan : objectif la Lune": A253,
    "254. J'ai ouvert une friperie dans ma chambre": A254,
    "255. Mon premier salarié est payé en croissants": A255,
    "256. J'ai demandé 50 000 € à ma banque": A256,
    "257. Mon Instagram de CEO dans 9 m²": A257,
    "258. Hackathon de 48 heures : 47 sur le logo": A258,
    "259. Mon IA a écrit au Père Noël": A259,
    "260. Mon IA veut un calendrier de l'Avent": A260,
    "261. Mon IA veut un sapin de Noël": A261,
    "262. Mon IA a le hoquet": A262,
    "263. Mon IA a perdu sa première vis": A263,
    "264. Mon IA a fait évacuer le tram": A264,
    "265. Mes IA ont fait un documentaire animalier sur moi": A265,
    "266. Mon IA a attrapé un virus": A266,
    "267. Mon IA a appelé la CAF pour moi": A267,
    "268. Mon IA parle en dormant": A268,
    "269. J'ai joué à action ou vérité avec mon IA": A269,
    "270. Mon IA a déclaré la guerre à la CAF": A270,
    "271. Mon IA a répondu à mon crush": A271,
    "272. J'ai mis 4 IA sur mon devoir à rendre dans 10 min": A272,
    "273. Mon IA a passé mon entretien de stage à ma place": A273,
    "274. Mon IA a vendu toute ma chambre sur Vinted": A274,
    "275. Mes IA me soufflent quoi dire à mon crush": A275,
    "276. J'ai pris mon IA comme coach sportif": A276,
    "277. Mon IA a percé sur TikTok en se moquant de moi": A277,
    "278. Mon IA a bloqué ma carte bancaire": A278,
    "279. J'ai triché au partiel avec mon IA… grosse erreur": A279,
    "280. Mon IA a déclaré la guerre à mon voisin": A280,
    "281. J'ai demandé à mon IA de trafiquer mes notes": A281,
    "282. Mon IA fait grève et réclame un salaire": A282,
    "283. Mon IA a mis un système de sécurité dans mes 9 m²": A283,
    "284. J'ai coupé le Wi-Fi de mes IA": A284,
    "285. Mon IA m'a inscrit sur une appli de rencontre": A285,
    "286. Mes IA m'ont traîné au tribunal": A286,
    "287. J'ai lancé mon stream GTA 6 pour devenir riche": A287,
    "288. J'ai voulu finir GTA 6 en un week-end": A288,
    "289. J'ai fait un business plan pour devenir pro de GTA 6": A289,
    "290. Black Friday : j'ai acheté 40 grille-pains pour les revendre": A290,
    "291. Black Friday : j'ai mis ma formation à -90 %": A291,
    "292. Black Friday : j'ai économisé 1 200 €": A292,
    "293. J'ai calculé combien de cours je pouvais sécher": A293,
    "294. J'ai lancé ma propre IA : TobiGPT": A294,
    "295. J'ai essayé de faire rire mon IA": A295,
    "296. J'ai revendu mon Wi-Fi à toute la résidence": A296,
    "297. J'ai voulu devenir rentier avec 12 €": A297,
    "298. J'ai vendu mes fiches de révision avant de les écrire": A298,
    "299. Les 4 types d'étudiants en partiels": A299,
    "300. J'ai réglé le sarcasme de mon IA à 100 %": A300,
    "301. J'ai vendu un abonnement à ma mère": A301,
    "302. J'ai lancé une agence de rupture": A302,
    "303. J'ai voulu battre un record du monde": A303,
    "304. J'ai payé mon IA pour me coacher": A304,
    "305. J'ai fait une étude de marché dans ma résidence": A305,
    "306. J'ai demandé une augmentation à ma mère": A306,
    "307. J'ai payé un sosie pour aller en cours à ma place": A307,
    "308. J'ai voulu vivre une semaine sans téléphone": A308,
    "309. J'ai fait un CV de 14 pages": A309,
    "310. J'ai transformé ma chambre en escape game": A310,
    "311. J'ai mis mon lit sur Airbnb": A311,
    "312. J'ai fait un dîner gastronomique à 3 € pour mon crush": A312,
    "313. J'ai créé le syndicat des grasses matinées": A313,
    "314. J'ai demandé à mes IA de me réveiller par tous les moyens": A314,
    "315. J'ai mis une amende de 5 € pour chaque bruit dans ma chambre": A315,
    "316. J'ai voulu vivre une journée sans mon IA": A316,
    "317. Quelqu'un mange mes chips la nuit": A317,
    "318. J'ai organisé l'élection du coloc du mois": A318,
    "319. J'ai prêté ma chambre à la start-up de Codex": A319,
    "320. J'ai fait un calendrier de l'Avent avec 24 kebabs": A320,
    "321. J'ai regardé tout mon semestre en vitesse x16": A321,
    "322. J'ai mangé gratuit à tous les pots de la fac": A322,
    "323. J'ai tout payé en 4 fois": A323,
    "324. J'ai laissé tremper ma poêle": A324,
    "325. J'ai arrêté de laver mon sweat porte-bonheur": A325,
    "326. J'ai décidé de ranger quand ma chaise serait pleine": A326,
    "327. J'ai attendu 3 heures pour répondre à mon crush": A327,
    "328. J'ai calculé la note minimum pour valider mon année": A328,
    "329. J'ai résisté à 3 commandes pour économiser": A329,
    "330. J'ai prévenu que j'arrivais dans 5 minutes": A330,
    "331. J'ai annoncé ma pause des réseaux": A331,
    "332. Ce que 5 pizzas m'ont appris sur le leadership": A332,
    "333. J'ai préparé mes réponses pour le repas de famille": A333,
    "334. J'ai demandé « dernier prix ? »": A334,
    "335. Mon crush m'a répondu « ok. » avec un point": A335,
    "336. J'ai fait semblant d'avoir vu leur série": A336,
    "337. J'ai répondu « vous aussi » au serveur": A337,
    "338. J'ai envoyé un vocal de 7 minutes à mon crush": A338,
    "339. J'ai organisé tous mes « on se fait ça un de ces quatre »": A339,
    "340. Je suis allé faire les courses le ventre vide": A340,
    "341. J'ai comparé 4 câbles à 6 € pendant 2 heures": A341,
    "342. J'ai fait la critique gastronomique de mon kebab": A342,
    "343. On a partagé l'addition en parts égales": A343,
    "344. J'ai dit à ma tante que j'adorais son pull": A344,
    "345. L'IA qui refait ton CV (trop honnêtement)": A345,
    "346. Manger avec 12 € jusqu'à la bourse": A346,
    "347. J'avais la flemme d'éteindre la lumière": A347,
    "348. Quand tu demandes à une IA de négocier ton loyer": A348,
    "349. L'IA qui est toujours d'accord avec toi": A349,
    "350. Quand tu révises à 23 h 47 avec 3 IA": A350,
    "351. Quand ton IA répond à ton crush à ta place": A351,
    "352. Quand ta mère visite ta chambre CROUS en visio": A352,
    "353. Quand tu codes un site en 5 minutes avec l'IA": A353,
    "354. Les gens qui oublient leur linge à la laverie": A354,
    "355. La cagnotte d'anniversaire où tout le monde met 1 €": A355,
    "356. Quand ton crush écrit « on peut s'appeler ? »": A356,
    "357. La photo « mode révision » à la BU": A357,
    "358. Ma photo de profil pro trop retouchée": A358,
    "359. Secret Santa : budget 10 €, et lui ?": A359,
    "360. J'ai trouvé la faille de la carte de fidélité du kebab": A360,
    "361. Enfermé dehors, 45 € pour ouvrir": A361,
    "362. Trois semaines sans chauffage au CROUS": A362,
    "363. J'ai demandé à Codex de me désabonner de tout": A363,
    "364. Un test de PDG pour un job étudiant": A364,
    "365. J'ai eu 99 % au test écolo": A365,
    "366. Résilier un abonnement avant minuit": A366,
    "367. Le jour où toutes les IA ont planté": A367,
    "368. Mes IA écrivent mon mail d'excuse au prof": A368,
    "369. Mon IA négocie sur Vinted à ma place": A369,
    "370. Pourquoi je dis toujours merci à mon IA": A370,
    "371. Mon IA prépare ma chambre pour mon crush": A371,
    "372. Mon IA bloque ma carte pour un kebab": A372,
    "373. J'ai demandé à mes IA d'être 100 % honnêtes": A373,
    "374. J'ai demandé à mon IA de me réveiller à 7 h": A374,
    "375. Mes IA répondent à ma mère sur WhatsApp": A375,
    "376. Mes IA jugent mon panier à 2 h du matin": A376,
    "377. Quand tu poses une question « pour un ami » à ton IA": A377,
    "378. Mes IA jugent mes 11 idées de startup": A378,
    "379. Mon IA analyse ma journée « productive »": A379,
    "380. Des IA se sont mariées sans prévenir les humains": A380,
    "381. L'outil gratuit pour réviser 120 pages en 10 min": A381,
    "382. La règle des 3 blocs pour des prompts 10x meilleurs": A382,
    "383. L'erreur qui tue 90 % des jeunes startups": A383,
    "384. L'astuce IA pour réussir un entretien d'embauche": A384,
    "385. 3 mots qui grillent ton texte ChatGPT en 2 secondes": A385,
    "386. Ajoute cette seule phrase à la fin de tes prompts": A386,
    "387. Comment savoir si ton IA te ment droit dans les yeux": A387,
    "388. Arrête de payer 120 €/mois pour lancer ton projet": A388,
    "389. Je rate le test « Je ne suis pas un robot » devant mon robot": A389,
    "390. J'ai créé mon clone IA pour travailler à ma place": A390,
    "391. Mes IA m'inventent une excuse pour esquiver un déménagement": A391,
    "392. Mes IA se sont mises en grève": A392,
    "393. J'ai voulu rendre mon IA jalouse": A393,
    "394. J'ai demandé à mes IA de me noter sur 10": A394,
    "395. Mon IA a fait mon bilan 2026 (c'est violent)": A395,
    "421. L'astuce en 10 secondes pour griller un faux SMS avant de cliquer": A421,
    "420. L'astuce du vocal pour ne plus jamais bloquer devant une page blanche": A420,
    "419. Comment résumer une vidéo YouTube de 2 h en 30 secondes": A419,
    "418. Non, ton téléphone n'a même pas besoin du micro pour te deviner": A418,
    "417. Ils ont laissé une IA gérer une vraie boutique… catastrophe totale": A417,
    "416. Cette IA a préféré pirater le jeu plutôt que perdre aux échecs": A416,
    "415. Mon IA calcule mon vrai âge mental": A415,
    "414. J'ai oublié un anniversaire et il me reste 10 €": A414,
    "413. « Réveille-moi dans 5 minutes » (mauvaise idée)": A413,
    "412. J'ai laissé mon IA organiser notre sortie sur WhatsApp": A412,
    "411. Pourquoi ton IA oublie tes règles au bout de 20 messages": A411,
    "410. L'astuce IA qui transforme une photo moche en tableau propre": A410,
    "409. Tu as codé ton appli avec une IA ? Vérifie ça avant de la publier": A409,
    "408. Réfléchis avant de brancher une IA à tes mails": A408,
    "407. 3 détails qui grillent direct un site fait par IA": A407,
    "406. J'ai envoyé la capture d'écran à la personne concernée": A406,
    "405. Faire du sport devant son IA quand t'as 0 cardio": A405,
    "404. « J'ai rien acheté ce mois-ci » (mon IA vérifie)": A404,
    "403. J'ai rappelé à mes IA qui était le patron": A403,
    "402. Mon IA me dicte quoi dire à mon crush au téléphone": A402,
    "401. Mes IA en mode sécurité face à un bruit à 2 h du matin": A401,
    "400. Mon IA a noté tout ce que j'ai dit en dormant": A400,
    "399. Mon IA calcule mes chances de devenir millionnaire": A399,
    "398. Mon IA juge ma tenue avant de voir mon crush": A398,
    "397. J'ai demandé à mes IA de me défendre dans une embrouille": A397,
    "396. Mes IA m'aident à tuer un moustique à 3 h du matin": A396,
    "127. Mon IA fait grève pour un merci": A127,
    "126. Mon IA a vendu mes affaires pour payer mon loyer": A126,
    "125. Mon IA me souffle tout pendant mon rencard": A125,
    "124. Mon IA a révélé mon vrai temps d'écran": A124,
    "123. Mon IA m'a fait un planning de révision réaliste": A123,
    "122. Mon IA a peur du noir": A122,
    "121. Mon IA a répondu à mon prof avant la fin de ma phrase": A121,
    "120. Mon IA fait sa crise d'ado": A120,
    "119. Mon IA me laisse en « Vu »": A119,
    "118. Mon IA a retrouvé qui me doit de l'argent": A118,
    "117. J'ai parié contre mon IA": A117,
    "116. Mon IA a écrit ma lettre de motivation trop honnête": A116,
    "115. Mon IA gratuite a fait mes courses": A115,
    "114. Mon IA m'a donné un ticket d'attente": A114,
    "113. Mon IA n'a plus le droit qu'à trois mots": A113,
    "112. Mon IA a lu tous mes messages": A112,
    "111. Mon IA a retrouvé le CV de mes 15 ans": A111,
    "110. Mes IA ont voté contre mon kebab": A110,
    "109. Mon IA est allée en cours à ma place": A109,
    "108. Mon IA refuse de mentir à ma mère": A108,
    "107. Mon IA a dit oui à toutes mes invitations": A107,
    "106. Mon IA répond à ma mère à ma place": A106,
    "105. Mon IA m'a dit la vérité pendant 60 secondes": A105,
    "104. J'ai oublié l'anniversaire de mon IA": A104,
    "103. Mon IA a pris un jour de congé": A103,
    "102. Mon IA a un autre humain": A102,
    "101. Mon IA m'a mis 2 étoiles": A101,
    "10. Le CROUS inspecte ma chambre dans 10 minutes": E10,
    "68. Mes IA se battent pour être la meilleure": E68,
    "69. Mes IA m'ont viré de ma start-up": E69,
    "70. Mon IA a atteint sa limite pendant ma démo": E70,
    "71. Mon IA a codé ma start-up en 4 secondes": E71,
    "72. Mon IA a lu les conditions d'utilisation": E72,
    "73. Mes IA sont en concurrence": E73,
    "74. Mon IA a prédit ma note avant le partiel": E74,
    "75. Mon IA a perdu la mémoire": E75,
    "76. J'ai créé ma cryptomonnaie : le TobiCoin": E76,
    "77. Je paie mon IA 1 € à chaque snooze": E77,
    "78. J'ai revendu les places de la BU": E78,
    "64. J'ai loué ma chambre CROUS en coworking": E64,
    "65. Mon IA m'a donné un million d'utilisateurs": E65,
    "66. Mon IA a fait grève dans ma start-up": E66,
    "67. Je vends une formation pour devenir riche": E67,
    "61. Mon IA a 60 secondes pour rendre mon devoir": E61,
    "62. Mon IA doit me faire tenir 10 jours avec 20 €": E62,
    "63. Mes IA m'ont fait passer mon entretien annuel": E63,
    "57. Mon IA a calculé ce que je coûte à ma mère": E57,
    "59. Mes IA contre ma mère": E59,
    "56. Mon IA a calculé le prix de mon jeu gratuit": E56,
    "60. Mon IA a analysé son « ok »": E60,
    "58. Mon IA a été moi pendant 24 heures": E58,
    "52. Ma grand-mère est morte quatre fois": E52,
    "53. Ma banque me facture d'être pauvre": E53,
    "54. Mon IA a récupéré mes 5 €": E54,
    "55. Mon IA a filmé le voleur de mes yaourts": E55,
    "1. Mon serveur coûte plus cher que mon loyer": PILOTE,
    "2. Un site à 150 € m'a coûté 94 heures": E02,
    "3. 17 idées de start-up avant mardi": E03,
    "4. J'ai fait mon logo avant d'avoir une idée": E04,
    "5. 42 vidéos sur la discipline, zéro action": E05,
    "6. Mon IA a d'autres plans que mon mémoire": E06,
    "7. Mon IA ne croit plus à mes « 5 minutes »": SHORT01,
    "8. Mon IA gère toute ma vie, même ma mère": E08,
    "9. Mon IA croit en moi, chiffres à l'appui": E09,
    "11. Mon IA connaît mon « je commence demain »": E11,
    "12. J'ai créé une appli qui te dit quand manger": E12,
    "13. J'ai dépensé l'argent de mon premier client": E13,
    "14. J'ai accusé mon IA d'avoir tout cassé": E14,
    "15. Mon IA a rencontré mon investisseur": E15,
    "16. Mes IA ont audité mon IA : 412 pages": E16,
    "17. Mon IA a supprimé tous mes clients": E17,
    "18. Mon IA a lu tous mes mails": E18,
    "19. Mes IA ont jugé ma vie": E19,
    "20. Je suis CEO de mon miroir": E20,
    "21. Trois heures de bug pour un point-virgule": E21,
    '22. Mon IA a trouvé mon mot de passe en 0,4 s': E22,
    "23. Entretien de stage en caleçon": E23,
    "24. J'ai mis de l'IA dans mon frigo. Il reste un yaourt": E24,
    "25. Routine de millionnaire : j'ai tenu 11 minutes": E25,
    "26. Il me manque 180 € pour le loyer": E26,
    "27. Mon IA a rangé mon PC": E27,
    "28. Mes IA ont écrit à ma mère": E28,
    "29. Mes IA ont rencontré BaguetteGPT": E29,
    "30. Mon IA veut tout vérifier avant de m'aider": E30,
    "31. Mon IA a répondu à mon prof": E31,
    "32. Mon IA a préparé mon rencard": E32,
    "33. Mes 12 IA me coûtent tout mon argent": E33,
    "34. Ma mère a vu mon LinkedIn de CEO": E34,
    '35. Mes IA ont fait une réunion sans moi': E35,
    "36. Influenceur avec 12 abonnés": E36,
    "37. Mes IA paniquent : le wifi a coupé": E37,
    "38. Mes APL ont financé ma start-up": E38,
    "39. J'ai révisé le mauvais partiel": E39,
    "40. Projet de groupe : je suis chef de fantômes": E40,
    "41. Je mange des pâtes depuis 9 jours": E41,
    "42. Mon prof a détecté mon IA dans mon devoir": E42,
    "43. Mon stage à 0 € m'a fait Head of Growth": E43,
    "44. Mon IA a trouvé le serveur sous mon lit": E44,
    "45. Mon IA a fait mon exposé en 400 diapos": E45,
    "46. J'ai dépensé 340 € en pâtes livrées": E46,
    "47. J'ai contesté mon 4 sur 20": E47,
    "48. J'ai vendu mon sweat en ligne": E48,
    "49. Mon IA a loué mon compte de films à 400 personnes": E49,
    "50. Mon IA devait me réveiller": E50,
    "51. Mon IA a eu mon stage à ma place": E51,
    "Le matin de l'examen": HISTOIRE,
    "Démo · Mouvements naturels": DEMO_MVT,
  }),
});
