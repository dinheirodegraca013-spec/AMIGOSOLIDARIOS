"""Calculadora local de orçamento de cotas. Não acessa APIs nem controla agentes."""
import argparse
import json
import math


def calculate(remaining, hours, reserve=12.0, observed=None):
    if not all(math.isfinite(x) for x in (remaining, hours, reserve)):
        raise ValueError('Valores devem ser finitos')
    if not 0 <= remaining <= 100 or not 0 <= reserve < 100 or hours <= 0:
        raise ValueError('Saldo/reserva em percentuais válidos e horas > 0')
    if observed is not None and (not math.isfinite(observed) or observed < 0):
        raise ValueError('Ritmo observado deve ser finito e não negativo')
    usable = max(0.0, remaining - reserve)
    pace = usable / hours
    if usable == 0:
        state = 'RESERVA: finalizar/checkpoint; não iniciar tarefa cara'
    elif observed is None:
        state = 'SEM RITMO OBSERVADO: onda conservadora'
    elif observed > pace:
        state = 'REDUZIR consumo e novas delegações'
    else:
        state = 'DENTRO DO RITMO: expansão apenas incremental e útil'
    return {'remaining_pp': remaining, 'hours_to_reset': hours,
            'usable_pp': round(usable, 4), 'sustainable_pp_h': round(pace, 6),
            'observed_pp_h': observed,
            'pressure_ratio': round(observed / pace, 4) if observed is not None and pace > 0 else None,
            'state': state}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--reserve', type=float, default=12)
    for name in ('five', 'week'):
        p.add_argument(f'--{name}-remaining', type=float)
        p.add_argument(f'--{name}-hours', type=float)
        p.add_argument(f'--{name}-observed', type=float, help='queda observada em pp/h na mesma janela, sem reset')
    a = p.parse_args()
    results = {}
    try:
        if not math.isfinite(a.reserve) or not 0 <= a.reserve < 100:
            raise ValueError('Reserva deve estar em [0,100)')
        for name in ('five', 'week'):
            rem, hours, obs = (getattr(a, f'{name}_{k}') for k in ('remaining', 'hours', 'observed'))
            if rem is None and hours is None and obs is None:
                results[name] = {'state': 'INDISPONÍVEL'}
            elif rem is None or hours is None:
                raise ValueError(f'{name}: saldo e horas devem ser fornecidos juntos')
            else:
                results[name] = calculate(rem, hours, a.reserve, obs)
    except ValueError as e:
        p.error(str(e))
    reserves = [k for k,v in results.items() if v.get('usable_pp') == 0]
    ratios = {k:v['pressure_ratio'] for k,v in results.items() if v.get('pressure_ratio') is not None}
    unknown = [k for k,v in results.items() if 'usable_pp' not in v or v.get('observed_pp_h') is None]
    if reserves:
        advice = 'Preservar checkpoint e não iniciar tarefas caras.'
    elif any(x > 1 for x in ratios.values()):
        advice = 'Reduzir consumo conforme a janela pressionada.'
    elif unknown:
        advice = 'Telemetria incompleta; operação conservadora, sem estimar número de agentes.'
    else:
        advice = 'Dentro do ritmo observado; ampliar somente com tarefas independentes e capacidade de integração.'
    print(json.dumps({'reserve_pp':a.reserve,'windows':results,'at_reserve':reserves,
                      'highest_observed_pressure':max(ratios,key=ratios.get) if ratios and not reserves else None,
                      'unknown_windows_or_rates':unknown,'advice':advice,
                      'note':'Estimativa linear por janela; sem previsão garantida de uso ou número de agentes.'},ensure_ascii=False,indent=2))

if __name__ == '__main__':
    main()
