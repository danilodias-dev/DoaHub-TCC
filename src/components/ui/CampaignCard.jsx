/* eslint-disable react/prop-types */
import { useState, useEffect } from 'react';
import { Heart, MapPin, Users, ExternalLink, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCampaigns } from '../../contexts/CampaignContext';
import { getCampaignDonationMode, getCategoryFallbackImage } from '../../utils/fiscalRules';

export function CampaignCard(props) {
  const {
    id,
    title,
    titulo,
    ongName,
    location,
    imageUrl,
    imagem_url,
    category,
    categoria,
    raisedAmount = 0,
    goalAmount = 1,
    donorsCount = 0,
    ongs,
  } = props;

  const navigate = useNavigate();
  const { selecionarCampanha } = useCampaigns();

  const displayTitle = title || titulo || 'Campanha Social';
  const displayCategory = category || categoria || '';
  const fallbackImg = getCategoryFallbackImage(displayCategory);
  const initialImg = imagem_url || imageUrl || fallbackImg;

  const [imgSrc, setImgSrc] = useState(initialImg);

  useEffect(() => {
    setImgSrc(imagem_url || imageUrl || fallbackImg);
  }, [imagem_url, imageUrl, fallbackImg]);

  const safeGoal = Number(goalAmount) > 0 ? Number(goalAmount) : 1;
  const safeRaised = Number(raisedAmount) || 0;
  const progressPercentage = Math.min(Math.round((safeRaised / safeGoal) * 100), 100);

  const donationMode = getCampaignDonationMode(ongs);

  const handleDoarAgoraIR = () => {
    selecionarCampanha(props);
    navigate(`/simulador?campanhaId=${id}`, {
      state: {
        ong: ongs || null,
        campanha: props,
      },
    });
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group">
      {/* Image Area — clicar abre /campanha/:id */}
      <Link to={`/campanha/${id}`} className="relative w-full h-48 block overflow-hidden">
        <img
          src={imgSrc}
          alt={displayTitle}
          onError={() => {
            if (imgSrc !== fallbackImg) setImgSrc(fallbackImg);
          }}
          className="object-cover w-full h-48 transition-transform duration-300 group-hover:scale-105"
        />

        {/* Badge de Modo de Doação (IR vs Site Externo) */}
        <div className="absolute top-3 left-3 z-10">
          {donationMode.hasFiscalDeduction ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-600/95 text-white shadow-sm backdrop-blur-sm">
              <ShieldCheck className="w-3.5 h-3.5" />
              Dedução IR (DARF)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/95 text-white shadow-sm backdrop-blur-sm">
              <ExternalLink className="w-3 h-3" />
              Site Externo • Sem Dedução de IR
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3 z-10">
          <button
            type="button"
            className="bg-white/80 backdrop-blur-sm w-10 h-10 rounded-full flex items-center justify-center text-gray-500 hover:text-red-500 hover:bg-white transition-all shadow-sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            aria-label="Favoritar campanha"
          >
            <Heart className="w-4 h-4" />
          </button>
        </div>
      </Link>

      {/* Content Area */}
      <div className="flex-grow flex flex-col p-5">
        <Link to={`/campanha/${id}`} className="hover:text-emerald-700 transition-colors">
          <h3 className="text-lg font-bold text-gray-900 line-clamp-2 leading-tight mb-2">
            {displayTitle}
          </h3>
        </Link>

        <p className="text-sm text-gray-500 truncate flex items-center gap-1 mb-4">
          <span className="truncate font-medium">{ongName}</span>
          <span className="w-1 h-1 rounded-full bg-gray-300 shrink-0"></span>
          <span className="flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {location}
          </span>
        </p>

        {/* Progress & Stats */}
        <div className="flex flex-col gap-3 mb-4">
          <div className="flex justify-between items-end">
            <div className="flex flex-col">
              <span className="text-xs text-gray-500">Arrecadado</span>
              <span className="text-sm font-medium text-gray-900">
                R$ {safeRaised.toLocaleString('pt-BR')}
              </span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-xs text-gray-500">Meta</span>
              <span className="text-sm font-medium text-gray-900">
                R$ {safeGoal.toLocaleString('pt-BR')}
              </span>
            </div>
          </div>

          <div
            role="progressbar"
            aria-valuenow={progressPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${progressPercentage}% da meta arrecadada`}
            className="w-full h-2 rounded-full bg-gray-100 overflow-hidden"
          >
            <div
              className="h-full bg-green-600 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          <div className="flex justify-between items-center">
            <span className="text-xs font-medium text-green-600">
              {progressPercentage}% alcançado
            </span>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> {donorsCount} doaram
            </span>
          </div>
        </div>

        {/* Action Button */}
        {donationMode.hasFiscalDeduction ? (
          <button
            type="button"
            onClick={handleDoarAgoraIR}
            className="mt-auto w-full py-3 rounded-xl font-semibold text-white bg-green-600 hover:bg-green-700 transition-colors duration-200 text-center"
          >
            Doar Agora
          </button>
        ) : donationMode.externalUrl ? (
          <div className="mt-auto flex flex-col gap-1.5">
            <a
              href={donationMode.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-xl font-semibold text-white bg-amber-600 hover:bg-amber-700 transition-colors duration-200 text-center inline-flex items-center justify-center gap-2"
            >
              <span>Apoiar no Site Oficial</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <p className="text-[11px] text-center text-amber-700 font-medium">
              Doação ocorre no site externo, sem dedução de IR.
            </p>
          </div>
        ) : (
          <Link
            to={`/campanha/${id}`}
            className="mt-auto w-full py-3 rounded-xl font-semibold text-white bg-gray-700 hover:bg-gray-800 transition-colors duration-200 text-center"
          >
            Ver Detalhes
          </Link>
        )}
      </div>
    </div>
  );
}
