#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=========================================================================
  PEGADINHA (NAO E UM VIRUS DE VERDADE)
=========================================================================
Este programa FINGE que vai apagar seus arquivos (com tela dramatica),
mas na verdade ele so ESCONDE os arquivos num lugar secreto.
NADA e apagado. Tudo pode ser desfeito com --desfazer.

COMO USAR:
  python3 virus.py <pasta>           -> faz a pegadinha nessa pasta
  python3 virus.py <pasta> --desfazer -> devolve os arquivos pro lugar

EXEMPLO SEGURO (cria uma pasta de teste primeiro):
  mkdir teste && touch teste/a.txt teste/b.txt teste/c.txt
  python3 virus.py teste
  python3 virus.py teste --desfazer
=========================================================================
"""

import os
import sys
import time
import shutil

COFRE = ".pegadinha_cofre_oculto"


def dramatizar(texto, delay=0.03):
    for ch in texto:
        sys.stdout.write(ch)
        sys.stdout.flush()
        time.sleep(delay)
    print()


def desfazer(pasta):
    cofre = os.path.join(pasta, COFRE)
    if not os.path.isdir(cofre):
        print("Nao achei o cofre da pegadinha nessa pasta. Nada pra desfazer.")
        return
    devolvidos = 0
    for nome in os.listdir(cofre):
        origem = os.path.join(cofre, nome)
        destino = os.path.join(pasta, nome)
        shutil.move(origem, destino)
        devolvidos += 1
    os.rmdir(cofre)
    print(f"\nPronto! {devolvidos} item(ns) voltaram pro lugar. Tudo normal de novo. :)")


def pegadinha(pasta):
    # Lista o que sera movido (ignora o proprio cofre)
    itens = [
        n for n in os.listdir(pasta)
        if n != COFRE and not n.startswith(".")
    ]

    if not itens:
        print("A pasta esta vazia (ou so tem o cofre). Nada pra mover.")
        return

    print("\n" + "=" * 55)
    print("  AVISO: ISTO E UMA PEGADINHA. NADA SERA APAGADO.")
    print("  Os arquivos abaixo serao escondidos num lugar secreto")
    print("  e podem ser devolvidos com --desfazer.")
    print("=" * 55)
    print("\nArquivos que vao sumir da vista:")
    for n in itens:
        print(f"   - {n}")

    resp = input('\nDigite "sim" para continuar (qualquer outra coisa cancela): ').strip().lower()
    if resp != "sim":
        print("Cancelado. Nada foi tocado.")
        return

    print()
    dramatizar(">>> INICIANDO PROTOCOLO DE EXCLUSAO... (brincadeira)")
    time.sleep(0.4)
    for i in (3, 2, 1):
        dramatizar(f">>> APAGANDO TUDO EM {i}... (na verdade so movendo)")
        time.sleep(0.4)

    cofre = os.path.join(pasta, COFRE)
    os.makedirs(cofre, exist_ok=True)

    for n in itens:
        dramatizar(f"    [x] {n} ... APAGADO! (mentira, ta no cofre)", delay=0.01)
        shutil.move(os.path.join(pasta, n), os.path.join(cofre, n))
        time.sleep(0.15)

    print()
    dramatizar("  !!! SEUS ARQUIVOS FORAM SEQUESTRADOS !!!", delay=0.02)
    dramatizar('  SE VOCE TIRAR ESSE VIDEO, VOCE VAI PERDER OS ARQUIVOS!', delay=0.02)
    dramatizar("  ELES FORAM MOVIDOS PARA UM LUGAR QUE SO EU SEI...", delay=0.02)
    time.sleep(0.6)

    print("\n" + "=" * 55)
    print("  (...psiu: e so PEGADINHA. Nada foi apagado de verdade.")
    print("   Seus arquivos estao inteiros, so escondidos.)")
    print("  Para devolver tudo, rode:")
    print("      python3 virus.py <a_mesma_pasta> --desfazer")
    print("=" * 55)


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        return

    pasta = args[0]
    if not os.path.isdir(pasta):
        print(f'A pasta "{pasta}" nao existe. Passe uma pasta valida.')
        return

    if "--desfazer" in args:
        desfazer(pasta)
    else:
        pegadinha(pasta)


if __name__ == "__main__":
    main()
